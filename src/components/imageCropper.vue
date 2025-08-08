<template>
    <a-modal class="image-cropper" v-model:visible="visible" title="编辑图片" :footer="false" @cancel="closeModal">
        <vue-cropper ref="cropperRef" :img="imageUrl" :autoCrop="true" :fixedBox="false" :centerBox="true"
            :canMoveBox="true" :info="true" outputType="png" :original="true" :enlarge="2.5" />
        <div style="margin-bottom: 16px;"></div>
        <!-- 协同编辑操作 -->
        <div class="image-edit-actions" v-if="isTeamSpace">
            <a-space>
                <a-button v-if="editingUser" disabled> {{ editingUser.userName }}正在编辑</a-button>
                <a-button v-if="canEnterEdit" type="primary" ghost @click="enterEdit">进入编辑</a-button>
                <a-button v-if="canExitEdit" danger ghost @click="exitEdit">退出编辑</a-button>
            </a-space>
        </div>
        <!-- 图片操作 -->
        <div style="margin-bottom: 16px" />
        <!-- 补充⁠禁用状态，如果有其他人在编辑，则禁用​按钮 -->
        <div class="image-cropper-actions">
            <a-space>
                <a-button @click="rotateLeft" :disabled="!canEdit">向左旋转</a-button>
                <a-button @click="rotateRight" :disabled="!canEdit">向右旋转</a-button>
                <a-button @click="changeScale(1)" :disabled="!canEdit">放大</a-button>
                <a-button @click="changeScale(-1)" :disabled="!canEdit">缩小</a-button>
                <a-button type="primary" :loading="loading" @click="handleConfirm" :disabled="!canEdit">确认</a-button>
            </a-space>
        </div>
    </a-modal>
</template>
<script setup lang="ts">
import { computed, onUnmounted, ref, watchEffect } from 'vue'
import { message } from 'ant-design-vue'
import { uploadPictureUsingPost } from '@/api/pictureController'
import { useUserLoingStore } from '@/stores/useUserLoginStore'
import PictureEditWebSocket from '@/constans/pictureEditWebSocket'
import { PICTURE_EDIT_ACTION_ENUM, PICTURE_EDIT_MESSAGE_TYPE_ENUM } from '@/constans/picture'
import { SPACE_TYPE_ENUM } from '@/constans/space'
interface Props {
    imageUrl?: string
    picture?: API.PictureVO
    spaceId?: number
    space?: API.SpaceVO
    onSuccess?: (newPicture: API.PictureVO) => void
}


const props = defineProps<Props>()

// 是否为团队空间
const isTeamSpace = computed(() => props.space?.spaceType === SPACE_TYPE_ENUM.TEAM)

//加载状态
const loading = ref(false)

// 是否可见
const visible = ref(false)
// 打开弹窗
const openModal = () => {
    visible.value = true
}

// 关闭弹窗
const closeModal = () => {
    visible.value = false
    // 关闭编辑弹窗时，退出编辑状态，释放websocket连接*****
    if (websocket) {
        websocket.disconnect()
    }
    editingUser.value = undefined
}




// 暴露函数给父组件
defineExpose({
    openModal,
})

// 获取图片裁切器的引用
const cropperRef = ref()

// 向左旋转
const rotateLeft = () => {
    cropperRef.value.rotateLeft()
    editAction(PICTURE_EDIT_ACTION_ENUM.ROTATE_LEFT)
}

// 向右旋转
const rotateRight = () => {
    cropperRef.value.rotateRight()
    editAction(PICTURE_EDIT_ACTION_ENUM.ROTATE_RIGHT)
}

// 缩放
const changeScale = (num: number) => {
    cropperRef.value.changeScale(num)
    if (num > 0) {
        editAction(PICTURE_EDIT_ACTION_ENUM.ZOOM_IN)
    } else {
        editAction(PICTURE_EDIT_ACTION_ENUM.ZOOM_OUT)
    }
}

/**
 * 编辑图片确认
 */

const handleConfirm = () => {
    cropperRef.value.getCropBlob((blob: Blob) => {
        // blob 为已裁切的文件
        const fileName = (props.picture?.name || 'image') + '.png'
        const file = new File([blob], fileName, { type: blob.type })
        //上传图片
        handleUpload({ file })
    })
}
/**
 * 上传
 * @param file
 */
const handleUpload = async ({ file }: any) => {
    loading.value = true
    try {

        const params: API.PictureUploadRequest = props.picture ? { id: props.picture.id } : {}
        params.spaceId = props.spaceId
        const res = await uploadPictureUsingPost(params, {}, file)
        if (res.data.code === 0 && res.data.data) {
            message.success('图片上传成功')
            // 将上传成功的图片信息传递给父组件
            props.onSuccess?.(res.data.data)
            closeModal();
        } else {
            message.error('图片上传失败，' + res.data.message)
        }
    } catch (error) {
        message.error('图片上传失败')
    } finally {
        loading.value = false
    }
}



// ============实时编辑=============
const loginUserStore = useUserLoingStore()
let loginUser = loginUserStore.loginUser

// 正在编辑的用户
const editingUser = ref<API.UserVO>()

// 没有用户正在编辑中，可以进入编辑
const canEnterEdit = computed(() => {
    return !editingUser.value
})

// 正在编辑的用户是本人，可以退出编辑
const canExitEdit = computed(() => {
    return editingUser.value?.id === loginUser.id
})

// 可以编辑
const canEdit = computed(() => {
    // 不是团队空间默认可以编辑图片
    if (!isTeamSpace.value) return true
    return editingUser.value?.id === loginUser.id
})


// 编写websocket逻辑
let websocket: PictureEditWebSocket | null

// 初始化websocket连接，绑定事件关系
const initWebsocket = () => {

    const pictureId = props.picture?.id

    if (!pictureId || !visible.value) return

    // 防止之前的连接未释放，导致新的连接无法建立，所以先释放之前的连接
    if (websocket) websocket.disconnect()

    // 创建websocket实例
    websocket = new PictureEditWebSocket(pictureId)

    // 建立连接
    websocket.connect()


    // 同步初始编辑的用户，后来的用户也能获取到当前是哪个用户在编辑图片
    // websocket.on('open', (msg) => {
    //     console.log("连接成功", msg);
    //     if (msg.user) {
    //         editingUser.value = msg.user
    //     }
    // })

    // 监听事件
    websocket.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.INFO, (msg) => {
        console.log("收到消息通知", msg);
        message.info(msg.message)
    })

    websocket.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.ERROR, (msg) => {
        console.log("收到错误通知", msg);
        message.info(msg.message)
    })

    websocket.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.ENTER_EDIT, (msg) => {
        console.log("收到进入编辑状态的通知", msg);
        message.info(msg.message)
        editingUser.value = msg.user
    })

    websocket.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.EDIT_ACTION, (msg) => {
        console.log("收到进入编辑操作的通知", msg);
        message.info(msg.message)
        // 根据收到的编辑操作执行相应的操作
        switch (msg.editAction) {
            case PICTURE_EDIT_ACTION_ENUM.ROTATE_LEFT:
                rotateLeft()
                break;
            case PICTURE_EDIT_ACTION_ENUM.ROTATE_RIGHT:
                rotateRight()
                break;
            case PICTURE_EDIT_ACTION_ENUM.ZOOM_IN:
                changeScale(1)
                break;
            case PICTURE_EDIT_ACTION_ENUM.ZOOM_OUT:
                changeScale(-1)
                break;
            default:
                message.info('未知操作')
                break;
        }
    })

    websocket.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.EXIT_EDIT, (msg) => {
        console.log('收到退出编辑状态的消息：', msg)
        message.info(msg.message)
        editingUser.value = undefined
    })
}

// 监听属性和visible变化，初始化websocket连接
watchEffect(() => {
    // 只有团队空间才初始化websocket连接
    if (isTeamSpace.value) {
        initWebsocket()
    }
})

// 组件卸载时，释放websocket连接*****
onUnmounted(() => {
    if (websocket) {
        websocket.disconnect()
    }
    editingUser.value = undefined
})

// 进入编辑状态
const enterEdit = () => {
    if (websocket) {
        websocket.sendMessage({
            type: PICTURE_EDIT_MESSAGE_TYPE_ENUM.ENTER_EDIT,
        })
    }
}

// 退出编辑状态
const exitEdit = () => {
    if (websocket) {
        // 发送退出编辑状态的请求
        websocket.sendMessage({
            type: PICTURE_EDIT_MESSAGE_TYPE_ENUM.EXIT_EDIT,
        })
    }
}

// 编辑图片操作
const editAction = (action: string) => {
    if (websocket) {
        // 发送编辑操作消息
        websocket.sendMessage({
            type: PICTURE_EDIT_MESSAGE_TYPE_ENUM.EDIT_ACTION,
            editAction: action
        })
    }

}

</script>

<style>
.image-cropper {
    text-align: center;
}

.image-cropper .vue-cropper {
    height: 400px !important;
}
</style>
