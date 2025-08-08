<template>
    <div class="picture-list">
        <!-- 图片列表 -->
        <a-list :grid="{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 5, xxl: 6 }" :data-source="dataList"
            :loading="loading">
            <template #renderItem="{ item: picture }">
                <a-list-item style="padding: 0">
                    <!-- 单张图片 -->
                    <a-card hoverable @click="doClickPicture(picture)">
                        <template #cover>
                            <img style="height: 180px; object-fit: cover" :alt="picture.name"
                                :src="picture.thumbnailUrl ?? picture.url" loading="lazy" />
                        </template>
                        <a-card-meta :title="picture.name">
                            <template #description>
                                <a-flex>
                                    <a-tag color="green">
                                        {{ picture.category ?? '默认' }}
                                    </a-tag>
                                    <a-tag v-for="tag in picture.tags" :key="tag">
                                        {{ tag }}
                                    </a-tag>
                                </a-flex>
                            </template>
                        </a-card-meta>
                        <template v-if="showOp" #actions>
                            <a-tooltip title="分享图片">
                                <ShareAltOutlined @click="(e) => doShare(picture, e)" />
                            </a-tooltip>
                            <a-tooltip title="以图搜图">
                                <SearchOutlined @click="(e) => doSearch(picture, e)" />
                            </a-tooltip>
                            <a-tooltip v-if="canEditPicture" title="编辑图片">
                                <EditOutlined @click="e => doEdit(picture, e)" />
                            </a-tooltip>
                            <a-tooltip v-if="canDeletePicture" title="删除图片">
                                <DeleteOutlined @click="e => doDelete(picture, e)" />
                            </a-tooltip>
                        </template>
                    </a-card>
                </a-list-item>
            </template>
        </a-list>
        <ShareModal ref="shareModalRef" :link="shareLink"></ShareModal>
    </div>
</template>

<script setup lang="ts">
import { EditOutlined, DeleteOutlined, SearchOutlined, ShareAltOutlined } from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import { message, Tooltip } from 'ant-design-vue'
import { deletePictureUsingPost } from '@/api/pictureController'
import ShareModal from "@/components/ShareModal.vue"
import { computed, ref } from 'vue'
import { SPACE_PERMISSION_ENUM } from '@/constans/space'
interface Props {
    dataList?: API.PictureVO[]
    loading?: boolean
    showOp?: boolean
    canEditPicture?: boolean
    canDeletePicture?: boolean
    onReload?: () => void
}

const props = withDefaults(defineProps<Props>(), {
    dataList: () => [],
    loading: false,
    showOp: false,
    canEditPicture: false,
    canDeletePicture: false,
})







// 跳转至图片详情
const router = useRouter()
const doClickPicture = (picture) => {
    router.push({
        path: `/picture/${picture.id}`,
    })
}

// 分享弹窗引用
const shareModalRef = ref()
// 分享链接
const shareLink = ref<string>()
// 分享
const doShare = (picture: API.PictureVO, e: Event) => {
    e.stopPropagation()
    shareLink.value = `${window.location.protocol}//${window.location.host}/picture/${picture.id}`
    if (shareModalRef.value) {
        shareModalRef.value.openModal()
    }
}



// 以图搜图
const doSearch = (picture, e) => {
    // 阻止冒泡
    e.stopPropagation()
    router.push({
        path: '/search_picture',
        query: {
            pictureId: picture.id,
        },
    })
    // window.open(`/search_picture?pictureId=${picture.id}`)
}

// 编辑
const doEdit = (picture, e) => {
    // 阻止冒泡
    e.stopPropagation()
    router.push({
        path: '/add_picture',
        query: {
            id: picture.id,
            spaceId: picture.spaceId,
        },
    })
}

// 删除
const doDelete = async (picture, e) => {
    // 阻止冒泡
    e.stopPropagation()
    const id = picture.id
    if (!id) {
        return
    }

    const res = await deletePictureUsingPost({ id })
    if (res.data.code === 0) {
        message.success('删除成功')
        // 让外层刷新
        props.onReload?.()
    } else {
        message.error('删除失败')
    }
}

</script>

<style scoped></style>
