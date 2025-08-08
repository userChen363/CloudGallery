<template>
    <div id="SpaceManagerPage">

        <a-flex justify="space-between">
            <h2>空间管理</h2>
            <!-- <a-space>
                <a-button type="primary" href="/admin/add_space" target="_blank">+ 创建空间</a-button>
                <a-button type="primary" href="/add_batchspace" target="_blank" ghost>分析公共图库</a-button>
                <a-button type="primary" href="/add_batchspace" target="_blank" ghost>分析全部空间</a-button>
            </a-space> -->
            <a-space>
                <a-button type="primary" href="/add_space" target="_blank">+ 创建空间</a-button>
                <a-button type="primary" ghost href="/space_analyze?queryPublic=1" target="_blank">
                    分析公共图库
                </a-button>
                <a-button type="primary" ghost href="/space_analyze?queryAll=1" target="_blank">
                    分析全空间
                </a-button>
            </a-space>

        </a-flex>
        <div style="margin-bottom: 16px;"></div>

        <!-- 内联搜索框 -->
        <a-form layout="inline" :model="spaceParams" @finish="doSearch">

            <a-form-item label="空间名称" name="spaceName">
                <a-input v-model:value="spaceParams.spaceName" placeholder="请输入空间名称" allow-clear />
            </a-form-item>

            <a-form-item label="空间级别" name="spaceLevel">
                <a-select v-model:value="spaceParams.spaceLevel" :options="SPACE_LEVEL_OPTIONS" placeholder="请输入空间级别"
                    style="min-width: 180px" allow-clear />
            </a-form-item>

            <a-form-item label="用户 id" name="userId">
                <a-input v-model:value="spaceParams.userId" mode="tags" placeholder="请输入用户 id" style="min-width: 180px"
                    allow-clear />
            </a-form-item>
            <a-form-item>
                <a-button type="primary" html-type="submit">搜索</a-button>
            </a-form-item>
        </a-form>
        <div style="margin-bottom:16px;"></div>


        <!-- 表格 -->
        <a-table :columns="columns" :data-source="dataList" :pagination="pagination" @change="doTableChange">

            <template #bodyCell="{ column, record }">

                <!-- 空间级别 -->
                <template v-if="column.dataIndex === 'spaceLevel'">
                    <div>{{ SPACE_LEVEL_MAP[record.spaceLevel] }}</div>
                </template>

                <!-- 空间使用情况 -->
                <template v-if="column.dataIndex === 'spaceUseInfo'">
                    <div>大小：{{ formatSize(record.totalSize) }} / {{ formatSize(record.maxSize) }}</div>
                    <div>数量：{{ record.totalCount }} / {{ record.maxCount }}</div>
                </template>


                <template v-else-if="column.dataIndex === 'createTime'">
                    {{ dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss') }}
                </template>
                <template v-else-if="column.dataIndex === 'editTime'">
                    {{ dayjs(record.editTime).format('YYYY-MM-DD HH:mm:ss') }}
                </template>


                <!-- 操作列 -->
                <template v-else-if="column.key === 'action'">
                    <a-space wrap>
                        <a-button type="link" :href="`/add_space?id=${record.id}`" target="_blank">编 辑</a-button>
                        <a-button type="link" danger @click="doDelete(record.id)">删除空间</a-button>
                        <!-- <a-popconfirm title="确定要删除该空间吗？" ok-text="确认删除" cancel-text="取消" @confirm="doDelete(record.id)">
                        </a-popconfirm> -->
                    </a-space>
                </template>
            </template>

        </a-table>
    </div>

</template>
<script lang="ts" setup>

import { message, Modal } from 'ant-design-vue';
import { computed, onMounted, reactive, ref } from 'vue';
import dayjs from "dayjs"
import { doPictureReviewUsingPost } from '@/api/pictureController';
import { SPACE_LEVEL_ENUM, SPACE_LEVEL_MAP, SPACE_LEVEL_OPTIONS } from "@/constans/space"
import { deleteSpaceUserUsingPost } from '@/api/spaceUserController';
import { deleteSpaceUsingPost, listSpaceByPageUsingPost } from '@/api/spaceController';
import { formatSize } from '@/utils';

// 表头
const columns = [
    {
        title: '空间 id',
        dataIndex: 'id',
        width: 80,
    },
    {
        title: '空间名称',
        dataIndex: 'spaceName',
    },
    {
        title: '空间级别',
        dataIndex: 'spaceLevel',
    },
    {
        title: '使用情况',
        dataIndex: 'spaceUseInfo',
    },
    {
        title: '用户 id',
        dataIndex: 'userId',
        width: 80,
    },
    {
        title: '创建时间',
        dataIndex: 'createTime',
    },
    {
        title: '编辑时间',
        dataIndex: 'editTime',
    },
    {
        title: '操作',
        key: 'action',
    },
]



// 数据  
const dataList = ref([])
const total = ref(0)

// 搜索条件  
const spaceParams = reactive<API.SpaceQueryRequest>({

})

// 分页参数  
const pagination = computed(() => {
    return {
        current: spaceParams.current ?? 1,
        pageSize: spaceParams.pageSize ?? 10,
        total: total.value,
        showSizeChanger: true,
        showTotal: (total) => `共 ${total} 条`,
    }
})

// 获取数据  
const fetchData = async () => {
    const res = await listSpaceByPageUsingPost({
        ...spaceParams,
    })
    if (res.data.data) {
        dataList.value = res.data.data.records ?? []
        total.value = res.data.data.total ?? 0
    } else {
        message.error('获取数据失败，' + res.data.message)
    }
}

// 页面加载时请求一次  
onMounted(() => {
    fetchData()
})

// 获取数据  
const doSearch = () => {
    console.log("搜索方法触发");

    // 重置搜索条件  
    spaceParams.current = 1
    fetchData()
}

// 表格变化处理  
const doTableChange = (page: any) => {
    spaceParams.current = page.current
    spaceParams.pageSize = page.pageSize
    fetchData()
}



// 页面加载一次请求一次数据
onMounted(() => {
    fetchData()
})


// 删除图片
const doDelete = async (id: any) => {
    if (!id) return
    Modal.confirm({
        title: '确认删除',
        content: '确定要删除该图片吗？此操作不可逆。',
        okText: '确认删除',
        okType: 'danger',
        cancelText: '取消',
        async onOk() {
            try {
                // deleteSpaceUsingPost
                const res = await deleteSpaceUsingPost({ id })
                if (res.data.code === 0) {
                    message.success("删除成功")
                    fetchData()
                } else {
                    message.error('删除失败' + res.data.message)
                }
            } catch (error) {
                if (error instanceof Error) {
                    message.error(error.message)
                } else {
                    message.error('删除过程中发生未知错误')
                }
            }
        },
        onCancel() {
            message.info('已取消删除操作')
        },
    });
}

/**
 * 审核图片
 */
// --- 模态框状态管理 ---
const open = ref<boolean>(false);
const confirmLoading = ref<boolean>(false);
const rejectionReason = ref<string>(''); // 用于绑定输入框的拒绝原因
const currentRecord = ref<API.Space | null>(null); // 用于暂存当前正在操作的记录

const showRejectModal = (record: API.Space) => {
    currentRecord.value = record; // 暂存记录
    rejectionReason.value = ''; // 清空上次输入的原因
    open.value = true; // 打开模态框
};

/**
 * 模态框“确定”按钮的点击事件
 * 在这里执行真正的“拒绝”逻辑
 */
const handleRejectConfirm = async () => {
    if (!rejectionReason.value) {
        message.warning('请输入拒绝原因');
        return; // 阻止操作
    }
    if (!currentRecord.value) {
        message.error('发生错误，未找到要操作的记录');
        return;
    }

    confirmLoading.value = true;

    try {
        const res = await doPictureReviewUsingPost({
            id: currentRecord.value.id,
            reviewStatus: PIC_REVIEW_STATUS_ENUM.REJECT,
            reviewMessage: rejectionReason.value, // 使用用户输入的原因
        });

        if (res.data.code === 0) {
            message.success('审核拒绝操作成功');
            open.value = false; // 关闭模态框
            fetchData(); // 刷新列表数据
        } else {
            message.error('审核拒绝操作失败: ' + res.data.message);
        }
    } catch (error) {
        message.error('网络或服务器错误');
    } finally {
        confirmLoading.value = false; // 无论成功失败，都取消加载状态
    }
};

/**
 * 用户点击取消或者关闭图标时的处理
 */
// const handleCancel = () => {
//     open.value = false;
// }
// const handleReview = async (record: API.Picture, reviewStatus: number) => {
//     const reviewMessage = reviewStatus === PIC_REVIEW_STATUS_ENUM.PASS ? "管理员审核通过" : "管理员审核拒绝"
//     const res = await doPictureReviewUsingPost({
//         id: record.id,
//         reviewStatus,
//         reviewMessage
//     })
//     if (res.data.code === 0) {
//         message.success("审核操作通过")
//         fetchData()
//     } else {
//         message.error("审核操作失败")
//     }
// }
// const data = []
</script>





<style scoped></style>
