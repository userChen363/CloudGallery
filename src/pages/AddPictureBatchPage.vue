<template>
    <div id="add-Picture-Batch-page">
        <h2 style="margin-bottom: 16px;">
            批量创建图片
        </h2>

        <!-- 图片信息表单 -->
        <a-form layout="vertical" :model="pictureFormData" @finish="handelSubmit">
            <a-form-item name="searchText" label="关键词">
                <a-input v-model:value="pictureFormData.searchText" placeholder="请输入关键词" allow-clear />
            </a-form-item>

            <a-form-item label="抓取数量" name="count">
                <a-input-number v-model:value="pictureFormData.count" placeholder="请输入抓取数量" :min="1" :max="30"
                    style="min-width: 180px;" allowClear></a-input-number>
            </a-form-item>

            <a-form-item label="名称前缀" name="namePrefix">
                <a-input v-model:value="pictureFormData.namePrefix" :options="categorOptuons"
                    placeholder="请输图片名称前缀，会自动补充前缀" allow-clear>
                </a-input>
            </a-form-item>

            <a-form-item>
                <a-button :loading="loading" type="primary" html-type="submit" style="width:100%">执行任务</a-button>
            </a-form-item>
        </a-form>
    </div>
    <!-- 表单要带name属性 -->
</template>

<script lang="ts" setup>
import { editPictureUsingPost, getPictureByIdUsingGet, getPictureVoByIdUsingGet, listPictureTagCategoryUsingGet, uploadPictureByBatchUsingPost } from '@/api/pictureController';
import PictureUpload from '@/components/PictureUpload.vue';
import PictureUploadByUrl from '@/components/PictureUploadByUrl.vue';
import { message } from 'ant-design-vue';
import router from '@/router';
import { onMounted, reactive, ref } from "vue"
import { useRoute } from 'vue-router';

// 图片表单
const picture = ref<API.PictureVO>()
const pictureFormData = reactive<API.PictureUploadByBatchRequest>({
    count: 10
})
const loading = ref(false)

// 补充选项数据
const categorOptuons = ref<string[]>([])
const tagOptions = ref<string[]>([])

// /**
//  * 
//  * 图片上传成功
//  * @param newPicture 
//  */
// const onSuccess = (newPicture: API.PictureVO) => {
//     // picture.value = newPicture;
//     // // 图片上传成功之后把图片名称回显到表单名称区域
//     // pictureForm.name = newPicture.name

//     picture.value = newPicture
//     pictureFormData.name = newPicture.name
// }


/**
 * 表单提交
 * @param values 
 */
const handelSubmit = async (values: any) => {
    loading.value = true

    try {
        const res = await uploadPictureByBatchUsingPost({
            ...pictureFormData
        })
        if (res.data.code === 0 || res.data.data) {
            message.success(`图片批量创建成功，共${res.data.data}张`)
            // 图片创建成功跳转到图片详情页面
            router.push({
                path: `/`
            })
        } else {
            message.error("图片创建失败" + res.data.message)
        }
        loading.value = false
    } catch (error) {
        message.error("图片创建失败" + error)
    }
};

// /**
//  * 给分类和标签选择框补充选项数据
//  */
// const getTagCategortyOptions = async () => {
//     try {
//         const res = await listPictureTagCategoryUsingGet()
//         if (res.data.data && res.data.code === 0) {
//             // 对获取到的数据使用map转换为组件需要的格式
//             tagOptions.value = (res.data.data.tagList ?? []).map((data: string) => {
//                 return {
//                     value: data,
//                     label: data
//                 }
//             })
//             categorOptuons.value = (res.data.data.categoryList ?? []).map((data: string) => {
//                 return {
//                     value: data,
//                     label: data
//                 }
//             })
//         } else {
//             message.error("加载选项失败" + res.data.message)
//         }
//     } catch (error) {
//         message.error("加载选项失败" + error)
//     }
// }

// onMounted(() => {
//     getTagCategortyOptions()
// })

/**
 * 获取旧图片id，然后进行修改
 * 
 */
const route = useRoute()
// const getOldPicture = async () => {

//     const id = route.query.id
//     if (id) {
//         const res = await getPictureVoByIdUsingGet({
//             id
//         })
//         if (res.data.data && res.data.code === 0) {
//             const data = res.data.data
//             picture.value = data
//             pictureFormData.name = data.name
//             pictureFormData.introduction = data.introduction
//             pictureFormData.category = data.category
//             pictureFormData.tags = data.tags
//         }
//     }
// }

// onMounted(() => {
//     getOldPicture()
// })
</script>





<style scoped>
#add-Picture-Batch-page {
    max-width: 720px;
    margin: 0 auto;
}
</style>
