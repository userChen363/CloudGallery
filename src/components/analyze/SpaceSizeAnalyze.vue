<template>
    <div class="space-size-analyze">
        <a-card title="空间图片大小分析" style="margin-top: 16px;">
            <v-chart :option="options" style="height: 320px; max-width: 100%;" :loading="loading"></v-chart>
        </a-card>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { message } from 'ant-design-vue';
import { getSpaceCategoryAnalyzeUsingPost, getSpaceSizeAnalyzeUsingPost, getSpaceTagAnalyzeUsingPost, getSpaceUsageAnalyzeUsingPost } from '@/api/spaceAnalyzeController';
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
        const res = await getSpaceSizeAnalyzeUsingPost({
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
    const pieData = dataList.value.map((item) => ({
        name: item.sizeRange,
        value: item.count,
    }))

    return {
        tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)',
        },
        legend: {
            top: 'bottom',
        },
        series: [
            {
                name: '图片大小',
                type: 'pie',
                radius: '50%',
                data: pieData,
            },
        ],
    }
})




</script>

<style scoped>
#space-size-analyze {}
</style>