<template>
    <div id="userManagerPage">
        <!-- 内联搜索框 -->
        <a-form layout="inline" :model="serchParams" @finish="doSerch">

            <a-form-item label="账号">
                <a-input v-model:value="serchParams.userAccount" placeholder="请输入账号" allow-clear />
            </a-form-item>
            <a-form-item label="用户名">
                <a-input v-model:value="serchParams.userName" placeholder="请输入用户名" allow-clear />
            </a-form-item>
            <a-form-item>
                <a-button type="primary" html-type="submit">搜索</a-button>
            </a-form-item>
        </a-form>

        <div style="margin-bottom:16px;"></div>
        <!-- 表格 -->
        <a-table :columns="columns" :data-source="dataList" :pagination="pagination" @change="doTableChange">

            <!-- 用户头像 -->
            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'userAvatar'">
                    <a-image :src="record.userAvatar" width="100px" />
                </template>


                <!-- 用户角色 -->
                <template v-else-if="column.dataIndex === 'userRole'">
                    <div v-if="record.userRole === 'user'">
                        <a-tag color="blue">普通用户</a-tag>
                    </div>
                    <div v-else>
                        <a-tag color="green">管理员</a-tag>
                    </div>
                </template>

                <!-- 创建时间 -->
                <template v-else-if="column.dataIndex === 'createTime'">
                    {{ dayjs(record.createTime).format("YYYY-MM-DD HH:mm:ss") }}
                </template>

                <!-- 操作 -->
                <template v-else-if="column.key === 'action'">
                    <a-button danger @click="doDelete(record.id)">删除</a-button>
                </template>
            </template>
        </a-table>
    </div>

</template>
<script lang="ts" setup>
import { deleteUserUsingPost, listUserVoByPageUsingPost } from '@/api/userController';
import { SmileOutlined, DownOutlined, ArrowsAltOutlined } from '@ant-design/icons-vue';
import { message, Modal } from 'ant-design-vue';
import { computed, onMounted, reactive, ref } from 'vue';
import dayjs from "dayjs"

// 表头
const columns = [
    {
        title: 'id',
        dataIndex: 'id',
    },
    {
        title: '账号',
        dataIndex: 'userAccount',
    },
    {
        title: '用户名',
        dataIndex: 'userName',
    },
    {
        title: '头像',
        dataIndex: 'userAvatar',
    },
    {
        title: '简介',
        dataIndex: 'userProfile',
    },
    {
        title: '用户角色',
        dataIndex: 'userRole',
    },
    {
        title: '创建时间',
        dataIndex: 'createTime',
    },
    {
        title: '操作',
        key: 'action',
    },
];

// 定义数据
const dataList = ref<API.UserVO[]>([])
const total = ref(0)

// 搜索条件
const serchParams = reactive<API.UserQueryRequest>({
    current: 1,
    pageSize: 10,//每一页条数
    // 排序规则
    sortField: "createTime",
    sortOrder: 'ascend'
})

// 分页器
const pagination = computed(() => {
    return (
        {
            current: serchParams.current,
            pageSize: serchParams.pageSize,
            total: total.value,
            showSizeChanger: true,//是否展示 pageSize 切换器，当 total 大于 50 时默认为 true
            hideOnSinglePage: false,//只有一页时是否隐藏分页器
            showTotal: (total: number) => `共${total}条数据`
        }
    )
})


// 搜索条件函数
const doSerch = () => {
    // 重置页码
    serchParams.current = 1
    fetchData()
}



// 页码或者pageSize改变的回调
const doTableChange = (page: any) => {
    serchParams.pageSize = page.pageSize;
    serchParams.current = page.current;
    // 改完数据后重新获取数据
    fetchData()
}



// 获取用户列表数据
const fetchData = async () => {

    try {
        const res = await listUserVoByPageUsingPost({
            ...serchParams
        })
        if (res.data.code === 0 && res.data.data) {
            dataList.value = res.data.data.records ?? [],
                total.value = res.data.data.total ?? 0
        } else {
            message.error("获取用户列表失败")
        }
    } catch (error) {
        if (error instanceof Error) {
            message.error(error.message)
        } else {
            message.error('删除过程中发生未知错误')
        }
    }

}


// 页面加载一次请求一次数据
onMounted(() => {
    fetchData()
})


// 删除用户
const doDelete = (id: any) => {
    if (!id) return

    Modal.confirm({
        title: '确认删除',
        content: '确定要删除该用户吗？此操作不可逆。',
        okText: '确认删除',
        okType: 'danger',
        cancelText: '取消',
        async onOk() {
            try {
                const res = await deleteUserUsingPost({ id })
                if (res.data.code === 0) {
                    message.success("删除成功")
                    fetchData()
                } else {
                    message.error("删除失败" + res.data.message)
                }
            } catch (error) {
                message.error('删除过程中发生未知错误')
            }
        },
        onCancel() {
            message.info('已取消删除操作')
        },
    });
}

// const data = []
</script>





<style scoped></style>
