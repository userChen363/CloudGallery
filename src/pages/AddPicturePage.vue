<template>
    <div id="add-Picture-page">
        <h2 style="margin-bottom: 16px;">
            {{ route.query.id ? "修改图片" : "创建图片" }}
        </h2>
        <a-typography-paragraph v-if="spaceId" type="secondary" style="margin-bottom: 16px">
            保存至空间：<a :href="`/space/${spaceId}`" target="_blank">{{ spaceId }}</a>
        </a-typography-paragraph>
        <!-- 选择上传方式 -->
        <a-tabs v-model:activeKey="uploadType">
            <a-tab-pane key="file" tab="文件上传">
                <PictureUpload :picture="picture" :spaceId="spaceId" :onSuccess="onSuccess" />
            </a-tab-pane>
            <a-tab-pane key="url" tab="URL 上传" force-render>
                <PictureUploadByUrl :picture="picture" :spaceId="spaceId" :onSuccess="onSuccess" />
            </a-tab-pane>
        </a-tabs>

        <!-- 图片编辑 -->
        <div v-if="picture" class="edit-bar">
            <a-space size="middle">
                <a-button :icon="h(EditOutlined)" @click="doEditPicture">编辑图片</a-button>
                <a-tooltip :title="resolutionErrorMsgForPainting">
                    <a-button type="primary" :icon="h(FullscreenExitOutlined)" @click="doImagePainting"
                        :disabled="!isResolutionValidForPainting">
                        AI 扩图
                    </a-button>
                </a-tooltip>
            </a-space>
            <!-- 图片裁切组件 -->
            <ImageCropper :space="space" ref="imageCropperRef" :imageUrl="picture?.url" :picture="picture" :spaceId="spaceId"
                :onSuccess="onCropSuccess" />
            <!-- ai 阔图组件  -->
            <ImagOutPainting ref="imageOutPaintingRef" :picture="picture" :spaceId="spaceId"
                :onSuccess="onPaintSuccess"></ImagOutPainting>
        </div>


        <!-- 图片信息表单 -->
        <a-form v-if="picture" layout="vertical" :model="pictureForm" @finish="handelSubmit">
            <a-form-item name="name" label="名称">
                <a-input v-model:value="pictureForm.name" placeholder="请输入名称" allow-clear />
            </a-form-item>

            <a-form-item label="简介" name="introduction">
                <a-textarea v-model:value="pictureForm.introduction" placeholder="请输入简介" autoSize :rows="2"
                    allowClear></a-textarea>
            </a-form-item>

            <a-form-item label="分类" name="category">
                <a-auto-complete v-model:value="pictureForm.category" :options="categorOptuons" placeholder="请输入分类"
                    allow-clear>
                </a-auto-complete>
            </a-form-item>

            <a-form-item label="标签" name="tags">
                <a-select v-model:value="pictureForm.tags" :options="tagOptions" mode="tags" placeholder="请输入标签"
                    allow-clear>
                </a-select>
            </a-form-item>

            <a-form-item>
                <a-button type="primary" html-type="submit" style="width:100%">创建</a-button>
            </a-form-item>
        </a-form>
    </div>
    <!-- 表单要带name属性 -->
</template>
<script lang="ts" setup>
import { editPictureUsingPost, getPictureByIdUsingGet, getPictureVoByIdUsingGet, listPictureTagCategoryUsingGet } from '@/api/pictureController';
import PictureUpload from '@/components/PictureUpload.vue';
import PictureUploadByUrl from '@/components/PictureUploadByUrl.vue';
import { message } from 'ant-design-vue';
import router from '@/router';
import { onMounted, reactive, ref, h, computed, watchEffect } from "vue"
import { useRoute } from 'vue-router';
import { EditOutlined, FullscreenExitOutlined } from '@ant-design/icons-vue';
import ImageCropper from '@/components/imageCropper.vue';
import ImagOutPainting from '@/components/imagOutPainting.vue';
import { getSpaceVoByIdUsingGet } from '@/api/spaceController';

// 图片表单
const picture = ref<API.PictureVO>()
const pictureForm = reactive<API.PictureEditRequest>({})


// 补充选项数据
const categorOptuons = ref<string[]>([])
const tagOptions = ref<string[]>([])
// 上传图片的方式
const uploadType = ref<'file' | 'url'>('file')


const route = useRoute()
const spaceId = ref()
onMounted(() => {
    return spaceId.value = route.query.spaceId
})
/**
 * 
 * 图片上传成功
 * @param newPicture 
 */
const onSuccess = (newPicture: API.PictureVO) => {
    // picture.value = newPicture;
    // // 图片上传成功之后把图片名称回显到表单名称区域
    // pictureForm.name = newPicture.name

    picture.value = newPicture
    pictureForm.name = newPicture.name
}


// 图片编辑弹窗引用
const imageCropperRef = ref()

// 编辑图片
const doEditPicture = () => {
    if (imageCropperRef.value) {
        imageCropperRef.value.openModal()
    }
    // if (imageCropperRef.value && picture.value?.url) {
    //     // 调用 openModal 时，把图片的 URL 传进去
    //     imageCropperRef.value.openModal(picture.value.url)
    // }
}

// 编辑成功事件
const onCropSuccess = (newPicture: API.PictureVO) => {
    picture.value = newPicture
}

//ai阔图相关======================
// 为AI扩图增加分辨率校验和提示语
const isResolutionValidForPainting = computed(() => {
    if (!picture.value?.picWidth || !picture.value?.picHeight) {
        return false;
    }
    const width = picture.value.picWidth;
    const height = picture.value.picHeight;
    // 检查图片的宽和高是否都在 [512, 4096] 的范围内
    return width >= 512 && width <= 4096 && height >= 512 && height <= 4096;
});

const resolutionErrorMsgForPainting = computed(() => {
    if (isResolutionValidForPainting.value) {
        return 'AI 智能扩展图片';
    }
    return '图片分辨率不符合要求。要求单边长度范围: [512, 4096] 像素。';
});

//ai阔图引用】
const imageOutPaintingRef = ref()


/**
 * AI 扩图 弹窗打开
 */
const doImagePainting = async () => {
    if (!isResolutionValidForPainting.value) {
        message.error(resolutionErrorMsgForPainting.value);
        return;
    }
    imageOutPaintingRef.value?.openModal()
}

// ai阔图成功回调
const onPaintSuccess = (newPicture: API.PictureVO) => {
    picture.value = newPicture
}


// 获取空间信息
const space = ref<API.SpaceVO>()
// 获取控件对象
const fetchSpace = async () => {
    if (spaceId.value) {
        const res = await getSpaceVoByIdUsingGet({
            id: spaceId.value
        })
        if (res.data.data && res.data.code === 0) {
            space.value = res.data.data
        } else {
            message.error("获取空间信息失败")
        }
    }
}
watchEffect(() => {
    fetchSpace()
})//获取空间信息然后传递给图片裁切组件

/**
 * 表单提交
 * @param values 
 */
const handelSubmit = async (values: any) => {
    const pictureId = picture.value?.id
    // console.log("pitureForm:", pictureForm);
    // console.log("Submitted values:", values);
    try {
        if (!pictureId) return
        const res = await editPictureUsingPost({
            id: pictureId,
            spaceId: spaceId.value,
            ...values
        })
        if (res.data.code === 0 || res.data.data) {
            message.success("图片创建成功")
            // 图片创建成功跳转到图片详情页面
            router.push({
                path: `/picture/${pictureId}`
            })
        } else {
            message.error("图片创建失败")
        }
    } catch (error) {
        message.error("图片创建失败" + error)
    }
};

/**
 * 给分类和标签选择框补充选项数据
 */
const getTagCategortyOptions = async () => {
    try {
        const res = await listPictureTagCategoryUsingGet()
        if (res.data.data && res.data.code === 0) {
            // 对获取到的数据使用map转换为组件需要的格式
            tagOptions.value = (res.data.data.tagList ?? []).map((data: string) => {
                return {
                    value: data,
                    label: data
                }
            })
            categorOptuons.value = (res.data.data.categoryList ?? []).map((data: string) => {
                return {
                    value: data,
                    label: data
                }
            })
        } else {
            message.error("加载选项失败" + res.data.message)
        }
    } catch (error) {
        message.error("加载选项失败" + error)
    }
}

onMounted(() => {
    getTagCategortyOptions()
})

/**
 * 获取旧图片id，然后进行修改
 * 
 */
const getOldPicture = async () => {

    const id = route.query.id
    if (id) {
        const res = await getPictureVoByIdUsingGet({
            id
        })
        if (res.data.data && res.data.code === 0) {
            const data = res.data.data
            picture.value = data
            pictureForm.name = data.name
            pictureForm.introduction = data.introduction
            pictureForm.category = data.category
            pictureForm.tags = data.tags
        }
    }
}

onMounted(() => {
    getOldPicture()
})

</script>





<style scoped>
#add-Picture-page {
    max-width: 720px;
    margin: 0 auto;
}

#add-Picture-page .edit-bar {
    text-align: center;
    margin: 16px 0;
}
</style>
