<template>
    <div id="BatchEditPictureModule">
        <a-modal v-model:open="visible" title="批量编辑图片" :footer="false" @cancel="closeModal">
            <a-typographt-paragraph type="secondary">*只对当前页面的图片生效</a-typographt-paragraph>
            <div style="margin: 16px 0;"></div>
            <!-- 图片信息表单 -->
            <a-form :model="BatchPictureFormdata" @finish="handelSubmit">
                <a-form-item label="分类" name="category">
                    <a-auto-complete v-model:value="BatchPictureFormdata.category" :options="categorOptuons"
                        placeholder="请输入分类" allow-clear>
                    </a-auto-complete>
                </a-form-item>

                <a-form-item label="标签" name="tags">
                    <a-select v-model:value="BatchPictureFormdata.tags" :options="tagOptions" mode="tags"
                        placeholder="请输入标签" allow-clear>
                    </a-select>
                </a-form-item>

                <a-form-item name="nameRule" label="命名规则">
                    <a-input v-model:value="BatchPictureFormdata.nameRule" placeholder="请输入命名规则，示例：名称{序号}"
                        allow-clear />
                </a-form-item>

                <a-form-item>
                    <a-button type="primary" html-type="submit" style="width:100%">提交</a-button>
                </a-form-item>
            </a-form>
        </a-modal>
    </div>
</template>
<script lang="ts" setup>
import { editPictureByBatchUsingPost, listPictureTagCategoryUsingGet } from '@/api/pictureController';
import { message } from 'ant-design-vue';
import router from '@/router';
import { onMounted, reactive, ref } from "vue"
import { useRoute } from 'vue-router';


const visible = ref<boolean>(false);
const openModal = () => {
    visible.value = true;
}

const closeModal = () => {
    visible.value = false;
}

// 定义组件属性类型
interface Props {
    pictureList: API.PictureVO[]
    spaceId: number
    onSuccess: () => void//操作成功回调函数，调用父组件的onSuccess函数，父组件定义绑定
}
// 给组件指定初始值
const props = withDefaults(defineProps<Props>(), {})
// 暴露函数给父组件
defineExpose({
    openModal,
});


// 图片表单
// const picture = ref<API.PictureVO>()
const BatchPictureFormdata = reactive<API.PictureEditByBatchRequest>({
    category: '', // 分类
    tags: [], // 标签
    nameRule: '', // 命名规则
})


// 补充选项数据
const categorOptuons = ref<string[]>([])
const tagOptions = ref<string[]>([])


const route = useRoute()
const spaceId = ref()
onMounted(() => {
    return spaceId.value = route.query.spaceId
})



/**
 * 表单提交
 * @param values 
 */
const handelSubmit = async (values: any) => {
    // console.log("表单提交", values);
    console.log(props.pictureList);


    if (!props.pictureList) return message.error("图片列表为空")
    try {
        const res = await editPictureByBatchUsingPost({
            // plictureId: props.pictureList.map((picture) => picture.id),
            pictureIdList: props.pictureList.map((picture) => picture.id),

            spaceId: props.spaceId,
            ...values
        })
        if (res.data.code === 0 || res.data.data) {
            message.success("操作成功")
            // 图片创建成功跳转到图片详情页面
            closeModal()
            props.onSuccess?.()
        } else {
            message.error("批量操作失败")
        }
    } catch (error) {
        message.error("操作失败" + error)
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



</script>
