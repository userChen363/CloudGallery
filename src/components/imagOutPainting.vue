<template>
    <a-modal style="height: 400px;" class="image-out-painting" v-model:visible="visible" title="AI 阔图" :footer="false"
        @cancel="closeModal">
        <a-row gutter="16">
            <a-col span="12">
                <h4>原始图片</h4>
                <img :src="picture?.url" :alt="picture?.name" style="max-width: 100%;">
            </a-col>
            <a-col span="12">
                <h4>结果图片</h4>
                <img v-if="!!resultImageUrl" :src="resultImageUrl" :alt="picture?.name" style="max-width: 100%;">
            </a-col>
        </a-row>
        <a-flex justify="center" align="center" style="margin-top: 20px">
            <a-space>
                <a-button type="primary" ghost @click="createTask" :loading="loading"
                    :disabled="!isResolutionValid">生成图片</a-button>
                <a-button v-if="resultImageUrl" type="primary" @click="handleUpload">保存结果</a-button>
            </a-space>
        </a-flex>
    </a-modal>
</template>
<script setup lang="ts">
import { onMounted, ref, watchEffect } from 'vue'
import { message } from 'ant-design-vue'
import { createPictureOutPaintingTaskUsingPost, getPictureOutPaintingTaskUsingGet, uploadPictureByUrlUsingPost } from '@/api/pictureController'
interface Props {
    picture?: API.PictureVO
    onSuccess?: (newPicture: API.PictureVO) => void//回调函数，告诉父页面，可以回显图片了
}

const props = defineProps<Props>()


// 是否可见
const visible = ref(false)
// 打开弹窗
const openModal = () => {
    visible.value = true
}
//等待状态
const loading = ref(false)
// 关闭弹窗
const closeModal = () => {
    visible.value = false
}

// 暴露函数给父组件
defineExpose({
    openModal,
})
// 图片分辨率是否符合要求
const isResolutionValid = ref(true)
// 分辨率错误提示信息
const resolutionErrorMsg = ref('')

// 结果图片
const resultImageUrl = ref<string>()

/**
 * 生成图片,创建任务
 */
const taskId = ref<string>()
const createTask = async () => {
    try {
        if (props.picture && isResolutionInvalid(props.picture)) {
            const { picWidth, picHeight } = props.picture;
            message.error(`图片分辨率不符合要求。当前: ${picWidth}x${picHeight}，要求单边长度范围: [512, 4096] 像素。`)
            return
        }
        if (!props.picture) return
        loading.value = true
        //调用后端阔图接口
        const res = await createPictureOutPaintingTaskUsingPost({
            pictureId: props.picture.id,
            // 根据需求设置阔图参数，后期可以添加一个表单，让用户输入阔图参数
            parameters: {
                xScale: 2,
                yScale: 2,
            }
        })
        if (res.data?.code === 0 && res.data.data) {
            message.success('阔图任务创建成功，请耐心等待，不要退出界面')
            // 保存taskId
            taskId.value = res.data.data.output?.taskId
            // 轮询查询任务状态
            startPolling()
        } else {
            message.error('阔图任务创建失败，' + res.data.message)
        }
    } catch (error) {
        message.error('阔图任务创建失败' + error.message)
    }
    loading.value = false
}




//轮询定时器
let pollingTimer: NodeJS.Timer | null = null
//开启定时器
const startPolling = () => {
    if (!taskId.value) return
    pollingTimer = setInterval(async () => {
        try {
            const res = await getPictureOutPaintingTaskUsingGet({
                taskId: taskId.value
            })
            if (res.data?.code === 0 && res.data.data) {
                const taskResult = res.data.data.output
                if (taskResult?.taskStatus === "SUCCEEDED") {
                    message.success("阔图任务执行成功")
                    resultImageUrl.value = taskResult?.outputImageUrl
                    //清除定时器
                    clearPolling()
                } else if (taskResult?.taskStatus === "FAILED") {
                    message.error("阔图任务执行失败")
                    //清除定时器
                    clearPolling()
                }
            }
        } catch (error) {
            console.error("轮询任务状态失败", error)
            message.error("阔图任务执行失败" + error.message)
            //清除定时器
            clearPolling()
        }
    }, 3000)
}
//清除定时器
const clearPolling = () => {
    if (pollingTimer) {
        clearInterval(pollingTimer)
        pollingTimer = null
        taskId.value = null
    }
}


// 是否正在上传
const uploadLoading = ref(false)
/**  
 * 上传  
 */
const handleUpload = async () => {
    uploadLoading.value = true
    try {
        const params: API.PictureUploadRequest = {
            fileUrl: resultImageUrl.value,
            spaceId: props.spaceId,
        }

        if (props.picture) {
            params.id = props.picture.id
        }
        const res = await uploadPictureByUrlUsingPost(params)
        if (res.data.code === 0 && res.data.data) {
            message.success('图片上传成功')
            // 将上传成功的图片信息传递给父组件  
            props.onSuccess?.(res.data.data)
            closeModal()
        } else {
            message.error('图片上传失败，' + res.data.message)
        }
    } catch (error) {
        message.error('图片上传失败')
    } finally {
        uploadLoading.value = false
    }
}


/**
 * 2. 更新图片分辨率检查函数，返回 true 代表不符合要求
 * @param picture 图片对象
 * @returns 是否不符合要求
 */
const isResolutionInvalid = (picture: API.PictureVO): boolean => {
    if (!picture?.picWidth || !picture?.picHeight) return true; // 没有尺寸视为无效
    const width = picture.picWidth;
    const height = picture.picHeight;
    // 如果宽度或高度不在 [512, 4096] 区间内，则视为无效
    return width < 512 || width > 4096 || height < 512 || height > 4096;
}

// 3. 使用 watchEffect 替换 onMounted，以响应式地检查分辨率
watchEffect(() => {
    if (props.picture) {
        const isInvalid = isResolutionInvalid(props.picture);
        isResolutionValid.value = !isInvalid; // 该 ref 控制着模态框内“生成图片”按钮的可用状态

        if (isInvalid) {
            resolutionErrorMsg.value = `图片分辨率不符合要求。当前分辨率: ${props.picture.picWidth}x${props.picture.picHeight}。要求单边长度范围: [512, 4096] 像素。`;
        } else {
            resolutionErrorMsg.value = '';
        }
    } else {
        isResolutionValid.value = false; // 没有图片则无效
    }
});
</script>

<style>
.image-out-painting {
    text-align: center;
}

.image-out-painting .vue-cropper {
    height: 400px !important;
}
</style>
