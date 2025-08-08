<template>
    <div id="pictureManagerPage">

        <a-flex justify="space-between">
            <h2>图片管理</h2>
            <a-space>
                <a-button type="primary" href="/add_picture" target="_blank">+ 创建图片</a-button>
                <a-button type="primary" href="/add_batchpicture" target="_blank" ghost>+ 批量创建图片</a-button>
            </a-space>
        </a-flex>
        <div style="margin-bottom: 16px;"></div>

        <!-- 内联搜索框 -->
        <a-form layout="inline" :model="serchParams" @finish="doSearch">

            <!-- <a-form-item label="关键词">
                <a-input v-model:value="searchParams.searchText" placeholder="从名称和简介搜索" allow-clear />
            </a-form-item> -->

            <a-form-item label="关键词" name="searchText">
                <a-input v-model:value="serchParams.searchText" placeholder="从名称和简介搜索" allow-clear />
            </a-form-item>

            <a-form-item label="类型" name="category">
                <a-input v-model:value="serchParams.category" placeholder="请输入类型" allow-clear />
            </a-form-item>

            <a-form-item label="标签" name="tags">
                <a-select v-model:value="serchParams.tags" mode="tags" placeholder="请输入标签" style="min-width: 180px"
                    allow-clear />
            </a-form-item>

            <a-form-item label="审核状态" name="reviewStatus">
                <a-select v-model:value="serchParams.reviewStatus" :options="PIC_REVIEW_STATUS_OPTIONS"
                    placeholder="请输入审核状态" style="min-width: 180px" allow-clear />
            </a-form-item>


            <a-form-item>
                <a-button type="primary" html-type="submit">搜索</a-button>
            </a-form-item>
        </a-form>


        <div style="margin-bottom:16px;"></div>
        <!-- 表格 -->
        <a-table :columns="columns" :data-source="dataList" :pagination="pagination" @change="doTableChange">

            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'url'">
                    <a-image :src="record.url" :width="120" />
                </template>
                <!-- 标签 -->
                <template v-if="column.dataIndex === 'tags'">
                    <a-space wrap>
                        <a-tag v-for="tag in JSON.parse(record.tags || '[]')" :key="tag">{{ tag }}</a-tag>
                    </a-space>
                </template>
                <!-- 图片信息 -->
                <template v-if="column.dataIndex === 'picInfo'">
                    <div>格式：{{ record.picFormat }}</div>
                    <div>宽度：{{ record.picWidth }}</div>
                    <div>高度：{{ record.picHeight }}</div>
                    <div>宽高比：{{ record.picScale }}</div>
                    <div>大小：{{ (record.picSize / 1024).toFixed(2) }}KB</div>
                </template>
                <!-- 审核信息 -->
                <template v-if="column.dataIndex === 'reviewMessage'">
                    <div>审核状态：{{ PIC_REVIEW_STATUS_MAP[record.reviewStatus] }}</div>
                    <div>审核信息：{{ record.reviewMessage }}</div>
                    <div>审核人：{{ record.reviewerId }}</div>
                    <div v-if="record.reviewTime">审核时间: {{ dayjs(record.reviewTime).format('YYYY-MM-DD HH:mm:ss') }}
                    </div>
                </template>

                <template v-else-if="column.dataIndex === 'createTime'">
                    {{ dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss') }}
                </template>
                <template v-else-if="column.dataIndex === 'editTime'">
                    {{ dayjs(record.editTime).format('YYYY-MM-DD HH:mm:ss') }}
                </template>
                <template v-else-if="column.key === 'action'">
                    <a-space wrap>

                        <a-button type="link" v-if="record.reviewStatus !== PIC_REVIEW_STATUS_ENUM.PASS"
                            @click="handlePass(record)">通过</a-button>


                        <a-button type="link" danger v-if="record.reviewStatus !== PIC_REVIEW_STATUS_ENUM.REJECT"
                            @click="showRejectModal(record)">拒绝</a-button>



                        <a-button type="link" :href="`/add_picture?id=${record.id}`" target="_blank">编辑</a-button>


                        <!-- <a-button type="link" danger @click="doDelete(record.id)">删除</a-button> -->
                        <a-popconfirm title="确定要删除这张图片吗？" ok-text="确认删除" cancel-text="取消"
                            @confirm="doDelete(record.id)">
                            <a-button type="link" danger>删除</a-button>


                        </a-popconfirm>
                    </a-space>
                </template>
            </template>

        </a-table>
        <a-modal v-model:open="open" title="输入拒绝原因" :confirm-loading="confirmLoading" @ok="handleRejectConfirm"
            @cancel="handleCancel" :mask="false">
            <a-textarea v-model:value="rejectionReason" autofocus placeholder="请输入拒绝原因，此原因将对用户可见" :rows="4" />
        </a-modal>
    </div>

</template>
<script lang="ts" setup>

import { message, Modal } from 'ant-design-vue';
import { computed, onMounted, reactive, ref } from 'vue';
import dayjs from "dayjs"
import { deletePictureUsingPost, doPictureReviewUsingPost, listPictureByPageUsingPost } from '@/api/pictureController';
import { PIC_REVIEW_STATUS_ENUM, PIC_REVIEW_STATUS_MAP, PIC_REVIEW_STATUS_OPTIONS } from "@/constans/picture"

// 表头
const columns = [
    {
        title: 'id',
        dataIndex: 'id',
        width: 80,
    },
    {
        title: '图片',
        dataIndex: 'url',
    },
    {
        title: '名称',
        dataIndex: 'name',
    },
    {
        title: '简介',
        dataIndex: 'introduction',
        ellipsis: true,
    },
    {
        title: '类型',
        dataIndex: 'category',
    },
    {
        title: '标签',
        dataIndex: 'tags',
    },
    {
        title: '图片信息',
        dataIndex: 'picInfo',
    },
    {
        title: '用户 id',
        dataIndex: 'userId',
        width: 80,
    },
    // {
    //     title: '空间 id',
    //     dataIndex: 'spaceId',
    //     width: 80,
    // },
    {
        title: '审核状态',
        dataIndex: 'reviewMessage',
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
];


// 数据  
const dataList = ref([])
const total = ref(0)

// 搜索条件  
const serchParams = reactive<API.PictureQueryRequest>({
    current: 1,
    pageSize: 10,
    sortField: 'createTime',
    sortOrder: 'descend',
})

// 分页参数  
const pagination = computed(() => {
    return {
        current: serchParams.current ?? 1,
        pageSize: serchParams.pageSize ?? 10,
        total: total.value,
        showSizeChanger: true,
        showTotal: (total) => `共 ${total} 条`,
    }
})

// 获取数据  
const fetchData = async () => {
    const res = await listPictureByPageUsingPost({
        ...serchParams,
        nullSpaceId: true,// 查询公共空间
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
    serchParams.current = 1
    fetchData()
}

// 表格变化处理  
const doTableChange = (page: any) => {
    serchParams.current = page.current
    serchParams.pageSize = page.pageSize
    fetchData()
}



// 页面加载一次请求一次数据
onMounted(() => {
    fetchData()
})


// 删除图片
const doDelete = async (id: any) => {
    if (!id) return
    // Modal.confirm({
    //     title: '确认删除',
    //     content: '确定要删除该图片吗？此操作不可逆。',
    //     okText: '确认删除',
    //     okType: 'danger',
    //     cancelText: '取消',
    //     async onOk() {
    try {
        const res = await deletePictureUsingPost({ id })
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
    // },
    // onCancel() {
    //     message.info('已取消删除操作')
    // },
    // });
}

/**
 * 审核图片
 */
// --- 模态框状态管理 ---
const open = ref<boolean>(false);
const confirmLoading = ref<boolean>(false);
const rejectionReason = ref<string>(''); // 用于绑定输入框的拒绝原因
const currentRecord = ref<API.Picture | null>(null); // 用于暂存当前正在操作的记录

const showRejectModal = (record: API.Picture) => {
    currentRecord.value = record; // 暂存记录
    rejectionReason.value = ''; // 清空上次输入的原因
    open.value = true; // 打开模态框
};
/**
 * 处理审核通过操作
 * @param record 要审核的图片记录
 */
const handlePass = async (record: API.Picture) => {
    // 对于“通过”，可以直接调用接口
    const res = await doPictureReviewUsingPost({
        id: record.id,
        reviewStatus: PIC_REVIEW_STATUS_ENUM.PASS,
        reviewMessage: '管理员审核通过', // 通过可以给一个默认的 reviewMessage
    });
    if (res.data.code === 0) {
        message.success('审核通过操作成功');
        fetchData(); // 刷新列表
    } else {
        message.error('审核通过操作失败: ' + res.data.message);
    }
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
const handleCancel = () => {
    open.value = false;
    // 你可以在这里选择性地重置状态
    // currentRecord.value = null;
    // rejectionReason.value = '';
}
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
