<template>
    <!-- 空间图片标签分析 -->
    <div class="space-tag-analyze">
        <a-card title="空间图库标签词云" style="margin-top: 16px;">
            <v-chart :option="options" style="height: 320px; max-width: 100%;" :loading="loading"></v-chart>
        </a-card>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { message } from 'ant-design-vue';
import { getSpaceCategoryAnalyzeUsingPost, getSpaceTagAnalyzeUsingPost, getSpaceUsageAnalyzeUsingPost } from '@/api/spaceAnalyzeController';
import VChart from "vue-echarts";
import "echarts";
import 'echarts-wordcloud';//引入词云图

interface Props {
    queryAll?: boolean,
    queryPublic?: boolean,
    spaceId?: number
}

const props = withDefaults(defineProps<Props>(), {
    queryAll: false,
    queryPublic: false,
})

// 图表数据
const dataList = ref<API.SpaceCategoryAnalyzeResponse>([])
// 加载状态
const loading = ref(false)

// 获取数据
const fetchData = async () => {
    loading.value = true
    try {
        const res = await getSpaceTagAnalyzeUsingPost({
            queryAll: props.queryAll,
            queryPublic: props.queryPublic,
            spaceId: props.spaceId
        })
        if (res.data.data && res.data.code === 0) {
            dataList.value = res.data.data ?? []
        }
        else {
            message.error("获取空间标签数据失败" + res.data.msg)
        }
    } catch (error) {
        message.error("获取空间标签数据失败" + error.message)
    }
    loading.value = false
}

watchEffect(() => {
    fetchData()
})


// 图表配置
const options = computed(() => {
    const tagData = dataList.value.map((item) => ({
        name: item.tag,
        value: item.count,
    }))

    return {
        tooltip: {
            trigger: 'item',
            formatter: (params: any) => `${params.name}: ${params.value} 次`,
        },
        series: [
            {
                type: 'wordCloud',
                gridSize: 10,
                sizeRange: [12, 50], // 字体大小范围
                rotationRange: [-90, 90],
                shape: 'circle',
                textStyle: {
                    color: () =>
                        `rgb(${Math.round(Math.random() * 255)}, ${Math.round(
                            Math.random() * 255,
                        )}, ${Math.round(Math.random() * 255)})`, // 随机颜色
                },
                data: tagData,
            },
        ],
    }
})



</script>

<style scoped>
#space-tag-analyze {}
</style>