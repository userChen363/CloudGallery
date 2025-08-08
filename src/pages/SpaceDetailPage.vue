<template>
    <div id="SpaceDetailPage">
        <!-- 空间信息 -->
        <a-flex justify="space-between" align="center">
            <h2 style="margin: 0;">{{ space.spaceName }}{{ SPACE_TYPE_MAP[space.spaceType] }}</h2>
            <a-space size="middle">
                <a-button v-if="canUploadPicture" type="primary" :href="`/add_picture?spaceId=${id}`" target="_blank">
                    + 创建图片
                </a-button>

                <a-button v-if="canManageSpaceUser" type="primary" ghost :icon="h(TeamOutlined)"
                    :href="`/spaceUserManage/${id}`" target="_blank">
                    成员管理
                </a-button>


                <a-button v-if="canManageSpaceUser" type="primary" ghost :icon="h(BarChartOutlined)"
                    :href="`/space_analyze?spaceId=${id}`" target="_blank">
                    空间分析
                </a-button>

                <a-button v-if="canEditPicture" type="primary" ghost :icon="h(EditOutlined)" @click="doBatchEdit"
                    target="_blank">
                    批量编辑
                </a-button>
                <a-tooltip :title="`占用空间 ${formatSize(space.totalSize)} / ${formatSize(space.maxSize)}`">
                    <a-progress type="circle" :percent="((space.totalSize * 100) / space.maxSize).toFixed(1)"
                        :size="42" />
                </a-tooltip>
            </a-space>
        </a-flex>
        <div style="margin-bottom: 16px;"></div>
        <!-- 搜素列表组件 -->
        <PictureSearchForm :onSearch="onSearch"></PictureSearchForm>
        <!-- 按颜色搜索 -->
        <a-form-item label="按颜色搜索" style="margin-top: 16px">
            <color-picker format="hex" @pureColorChange="onColorChange" />
        </a-form-item>

        <!-- 图片列表 -->
        <PictureList :canEditPicture="canEditPicture" :canDeletePicture="canDeletePicture" :dataList="dataList"
            :loading="loading" :showOp="true" :onReload="fetchData" />

        <a-pagination style="text-align: right" v-model:current="searchParams.current"
            v-model:pageSize="searchParams.pageSize" :total="total"
            :show-total="() => `图片总数 ${total} / ${space.maxCount}`" @change="onPageChange" />

        <BatchEditPictureModule ref="batchEditPictureModuleRef" :spaceId="id" :pictureList="dataList"
            :onSuccess="onBatchEditSuccess">
        </BatchEditPictureModule>

    </div>
</template>


<script setup lang="ts">
import BatchEditPictureModule from '@/components/BatchEditPictureModule.vue';
import { listPictureVoByPageUsingPost, searchPictureByColorUsingPost } from '@/api/pictureController';
import { computed, onMounted, watch, } from 'vue'
import PictureSearchForm from '@/components/PictureSearchForm.vue';
import { ref, h } from 'vue';
import { EditOutlined, BarChartOutlined, TeamOutlined } from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import { formatSize } from "@/utils/index"
import { getSpaceVoByIdUsingGet } from '@/api/spaceController';
import PictureList from '@/components/PictureList.vue';
import { ColorPicker } from 'vue3-colorpicker';
import "vue3-colorpicker/style.css";
import { SPACE_PERMISSION_ENUM, SPACE_TYPE_MAP } from '@/constans/space';

const props = defineProps<({
    id: string | number
})>()
const space = ref<API.SpaceVO>({})


// 通用权限检查函数
function createPermissionChecker(permission: string) {
    return computed(() => {
        return (space.value.permissionList ?? []).includes(permission)
    })
}
// 定义权限检查
const canManageSpaceUser = createPermissionChecker(SPACE_PERMISSION_ENUM.SPACE_USER_MANAGE)
const canUploadPicture = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_UPLOAD)
const canEditPicture = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
const canDeletePicture = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_DELETE)


/**
 * 获取空间详情
 */
const getSpaceData = async () => {
    try {
        const res = await getSpaceVoByIdUsingGet({
            id: props.id
        })
        if (res.data.data && res.data.code === 0) {
            space.value = res.data.data
        } else {
            message.error("获取空间详情失败" + res.data.message)
        }
    } catch (error) {
        message.error("获取空间详情失败" + error)
    }
}


onMounted(() => [
    getSpaceData()
])

const dataList = ref([])
const total = ref(0)
const loading = ref(true)
// console.log(dataList.value);

/**
 * 搜索条件
 */
const searchParams = ref<API.PictureQueryRequest>({
    current: 1,
    pageSize: 12,
    sortField: 'createTime',
    sortOrder: 'descend',
})

/**
 * 分页参数
 */
const onPageChange = (page, pageSize) => {
    searchParams.value.current = page
    searchParams.value.pageSize = pageSize
    fetchData()
}
// 搜索
const onSearch = (newSearchParams: API.PictureQueryRequest) => {
    console.log(newSearchParams);

    searchParams.value = {
        ...searchParams.value,
        ...newSearchParams,
        current: 1,
    }
    fetchData()
}
/**
 * 颜色搜索
 */
const onColorChange = async (color: string) => {
    try {
        const res = await searchPictureByColorUsingPost({
            picColor: color,
            spaceId: props.id
        })
        if (res.data.code === 0 && res.data.data) {
            const data = res.data.data ?? [];
            dataList.value = data;
            total.value = data.length;
        } else {
            message.error("按颜色搜索失败" + res.data.message)
        }
    } catch (error) {
        message.error("按颜色搜索失败" + error)
    }
}

/**
 * 获取数据
 */
const fetchData = async () => {
    loading.value = true
    const params = {
        spaceId: props.id,
        ...searchParams.value
    }
    // listPictureVoByPageUsingPost
    // listPictureByPageUsingPost
    const res = await listPictureVoByPageUsingPost(params)
    try {
        if (res.data.data && res.data.code === 0) {
            dataList.value = res.data.data.records
            total.value = res.data.data.total
        } else {
            message.error("获取图片列表失败" + res.data.message)
        }
    } catch (error) {
        message.error("获取图片列表失败" + error)
    }
    loading.value = false
}
onMounted(() => {
    fetchData()
})

/**
 * 打开编辑弹窗
 */
const batchEditPictureModuleRef = ref()

const doBatchEdit = () => {
    if (batchEditPictureModuleRef.value) {
        batchEditPictureModuleRef.value.openModal()
    }
}

/**
 * 批量编辑成功
 */
const onBatchEditSuccess = () => {
    fetchData()
}


watch(() => props.id, () => {
    fetchData()
    getSpaceData()
})
</script>



<style scoped></style>
