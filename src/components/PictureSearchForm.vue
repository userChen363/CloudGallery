<template>
    <div id="PictureSearchForm">

        <a-form layout="inline" :model="serchParams" @finish="doSearch">

            <a-form-item label="关键词" name="searchText">
                <a-input v-model:value="serchParams.searchText" placeholder="从名称和简介搜索" allow-clear />
            </a-form-item>

            <a-form-item label="分类" name="category">
                <a-auto-complete v-model:value="serchParams.category" style="min-width: 180px"
                    :options="categoryOptions" placeholder="请输入分类" allowClear />
            </a-form-item>
            <a-form-item label="标签" name="tags">
                <a-select v-model:value="serchParams.tags" style="min-width: 180px" :options="tagOptions" mode="tags"
                    placeholder="请输入标签" allowClear />
            </a-form-item>


            <a-form-item label="日期" name="tags">
                <a-range-picker style="max-width: 300px; min-width: 260px;" show-time v-model:value="dateRange"
                    :placeholder="['编辑开始日期', '编辑结束时间']" format="YYYY/MM/DD HH:mm:ss" :presets="rangePresets"
                    @change="onRangeChange" />
            </a-form-item>

            <a-form-item label="名称" name="name">
                <a-input v-model:value="serchParams.name" placeholder="请输入名称 " allow-clear />
            </a-form-item>

            <a-form-item label="简介" name="introduction">
                <a-input v-model:value="serchParams.introduction" placeholder="请输入简介" allow-clear />
            </a-form-item>

            <a-form-item label="宽度" name="picWidth">
                <a-input v-model:value="serchParams.picWidth" placeholder="请输入宽度" allow-clear
                    style="max-width: 120px ;min-width: 80px;" />
            </a-form-item>

            <a-form-item label="高度" name="picHeight">
                <a-input v-model:value="serchParams.picHeight" placeholder="请输入高度" allow-clear
                    style="max-width: 120px ;min-width: 80px;" />
            </a-form-item>

            <a-form-item label="格式" name="picFormat">
                <a-select v-model:value="serchParams.picFormat" style="min-width: 120px" :options="formatOptions"
                    placeholder="请选择格式" allowClear />
            </a-form-item>


            <a-form-item>
                <a-space>
                    <a-button type="primary" html-type="submit" style="width: 96px;">搜索</a-button>
                    <a-button html-type="reset" @click="doClear">重置</a-button>
                </a-space>
            </a-form-item>
        </a-form>


        <div style="margin-bottom:16px;"></div>
        <!-- 表格 -->
    </div>

</template>
<script lang="ts" setup>

import { message, Modal } from 'ant-design-vue';
import { computed, onMounted, reactive, ref } from 'vue';
import dayjs from "dayjs"
import { listPictureTagCategoryUsingGet } from '@/api/pictureController';

const dateRange = ref<any>([])
// 搜索条件  
interface Props {
    onSearch?: (searchParams: API.PictureQueryRequest) => void
}
const props = defineProps<Props>()

const serchParams = reactive<API.PictureQueryRequest>({
    current: 1,
    pageSize: 10,
    sortField: 'createTime',
    sortOrder: 'descend',
})

// 图片格式选项
const formatOptions = ref([
    { value: 'jpeg', label: 'JPEG' },
    { value: 'png', label: 'PNG' },
    { value: 'jpg', label: 'JPG' },
    { value: 'webp', label: 'WebP' }
])
/**
 * 日期范围更改时触发
 */
const onRangeChange = (dates: any, dateStrings: any) => {
    if (dates.length < 2) {
        serchParams.startEditTime = undefined
        serchParams.endEditTime = undefined
    } else {
        serchParams.startEditTime = dates[0].toDate()
        serchParams.endEditTime = dates[1].toDate()
    }
}
// 时间范围预设
const rangePresets = ref([
    { label: '过去 7 天', value: [dayjs().add(-7, 'd'), dayjs()] },
    { label: '过去 14 天', value: [dayjs().add(-14, 'd'), dayjs()] },
    { label: '过去 30 天', value: [dayjs().add(-30, 'd'), dayjs()] },
    { label: '过去 90 天', value: [dayjs().add(-90, 'd'), dayjs()] },
])

//获取分类和标签表单项的默认选项列表
const categoryOptions = ref<string[]>([])
const tagOptions = ref<string[]>([])


// 获取数据  
const doSearch = () => {
    /**
     * 当子组件执行props.onSearch?.(serchParams)时，
     * 实际上就是在调用父组件中定义的onSearch方法，并
     * 将搜索参数传递给父组件进行处理。
     */
    props.onSearch?.(serchParams)
    serchParams.current = 1
    // alert("1")
}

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
            categoryOptions.value = (res.data.data.categoryList ?? []).map((data: string) => {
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

const doClear = () => {
    Object.keys(serchParams).forEach(key => {
        serchParams[key] = undefined
    })
    dateRange.value = []
    props.onSearch?.(serchParams)
}
</script>




<style scoped>
#PictureSearchForm .ant-form-item {
    margin-top: 16px;
}
</style>
