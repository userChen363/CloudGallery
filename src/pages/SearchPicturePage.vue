<template>

    <div id="SearchPicturePage">
        <h2 style="margin-bottom: 16px 0;">以图搜图</h2>
        <h3 style="margin-bottom: 16px 0;">原图</h3>
        <a-card style="width: 240px">
            <template #cover style="height: 180px; object-fit: cover">
                <img :src="picture.thumbnailUrl ?? picture.url" :alt="picture.name">
            </template>
        </a-card>
        <h3 style="margin-bottom: 16px 0;">图片列表</h3>
        <a-list :grid="{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 5, xxl: 6 }" :data-source="dataList">
            <template #renderItem="{ item }">
                <a-list-item style="padding: 0">
                    <a :href="item.fromUrl" target="_blank">
                        <a-card>
                            <template #cover>
                                <img style="height: 180px; object-fit: cover" :src="item.thumbUrl" />
                            </template>
                        </a-card>
                    </a>
                </a-list-item>
            </template>
        </a-list>
    </div>
</template>


<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getPictureVoByIdUsingGet, searchPictureByColorUsingPost, searchPictureByPictureUsingPost } from '@/api/pictureController'
import { message } from 'ant-design-vue'


const route = useRoute();
// 图片 id
const pictureId = computed(() => {
    return route.query?.pictureId
})
const picture = ref<API.PictureVO>({})

/**
 * 获取老数据
 */
const getOldPicture = async () => {
    try {
        const id = route.query?.pictureId;
        if (!id) return;
        const res = await getPictureVoByIdUsingGet({ id: id })
        if (res.data.code === 0 && res.data.data) {
            const data = res.data.data
            picture.value = data
        }
        else {
            message.error("系统获取图片数据失败" + res.data.message)
        }
    } catch (error) {
        message.error("获取图片数据失败" + error)

    }
}
onMounted(() => {
    getOldPicture()
})

/**
 * 获取图片搜索结果
 */
const dataList = ref<API.ImageSearchResult[]>([])
const fetchDataList = async () => {
    try {
        const res = await searchPictureByPictureUsingPost({
            pictureId: pictureId.value,
        })
        if (res.data.code === 0 && res.data.data) {
            dataList.value = res.data.data ?? []
        } else {
            message.error("获取图片搜索结果失败" + res.data.message)
        }
    } catch (error) {
        message.error("获取图片搜索结果失败" + error)
    }
}

onMounted(() => {
    fetchDataList()
})
</script>

<style scoped>
#SearchPicturePage {}
</style>