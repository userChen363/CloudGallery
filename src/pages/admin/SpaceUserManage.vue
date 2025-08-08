<template>
    <!-- 空间成员管理 -->
    <div id="SpaceManagerPage">

        <a-flex justify="space-between">
            <h2>空间成员管理</h2>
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

        <!-- 添加成员表单 -->
        <a-form layout="inline" :model="formData" @finish="handleSubmit">
            <a-form-item label="用户 id" name="userId">
                <a-input v-model:value="formData.userId" placeholder="请输入用户 id" allow-clear />
            </a-form-item>
            <a-form-item>
                <a-button type="primary" html-type="submit">添加用户</a-button>
            </a-form-item>
        </a-form>
        <div style="margin-bottom:16px;"></div>


        <!-- 表格 -->
        <a-table :columns="columns" :data-source="dataList">
            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'userInfo'">
                    <a-space>
                        <a-avatar :src="record.user?.userAvatar" />
                        {{ record.user?.userName }}
                    </a-space>
                </template>
                <template v-if="column.dataIndex === 'spaceRole'">
                    <a-select v-model:value="record.spaceRole" :options="SPACE_ROLE_OPTIONS"
                        @change="(value) => editSpaceRole(value, record)" />
                </template>
                <template v-else-if="column.dataIndex === 'createTime'">
                    {{ dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss') }}
                </template>
                <template v-else-if="column.key === 'action'">
                    <a-space wrap>
                        <a-button type="link" danger @click="doDelete(record.id)">删除</a-button>
                    </a-space>
                </template>
            </template>
        </a-table>

    </div>

</template>
<script lang="ts" setup>

import { message, Modal } from 'ant-design-vue';
import { onMounted, reactive, ref } from 'vue';
import dayjs from "dayjs"
import { addSpaceUserUsingPost, deleteSpaceUserUsingPost, editSpaceUserUsingPost, listSpaceUserUsingPost } from '@/api/spaceUserController';
import { SPACE_ROLE_OPTIONS } from '@/constans/space';


interface Props {
    id: string
}
const props = defineProps<Props>()

// 添加用户数据
const formData = reactive<API.SpaceUserAddRequest>({})


// 表格列
const columns = [
    {
        title: '用户',
        dataIndex: 'userInfo',
    },
    {
        title: '角色',
        dataIndex: 'spaceRole',
    },
    {
        title: '创建时间',
        dataIndex: 'createTime',
    },
    {
        title: '操作',
        key: 'action',
    },
]

// 数据  
const dataList = ref([])

// // 搜索条件  
// const spaceParams = reactive<API.SpaceQueryRequest>({

// })

// 提交表单
const handleSubmit = async () => {
    try {
        const spaceId = props.id
        if (!spaceId) {
            return
        }
        const res = await addSpaceUserUsingPost({
            spaceId,
            ...formData
        })
        if (res.data.code === 0) {
            message.success("添加成功")
            fetchData()
        } else {
            message.error('添加失败，' + res.data.message)
        }
    } catch (error) {
        message.error('添加失败，' + error.message)
    }
}


// 获取数据  
const fetchData = async () => {
    const spaceId = props.id;
    if (!spaceId) return;
    const res = await listSpaceUserUsingPost({
        spaceId,
    })
    if (res.data.data) {
        dataList.value = res.data.data ?? []
        // fetchData()
    } else {
        message.error('获取数据失败，' + res.data.message)
    }
}

// 页面加载一次请求一次数据
onMounted(() => {
    fetchData()
})


// 删除成员角色
const doDelete = async (id: any) => {
    if (!id) return
    Modal.confirm({
        title: '确认移除',
        content: '确定要移除改成员吗？此操作不可逆。',
        okText: '确认移除',
        okType: 'danger',
        cancelText: '取消',
        async onOk() {
            try {
                // deleteSpaceUsingPost
                const res = await deleteSpaceUserUsingPost({ id })
                if (res.data.code === 0) {
                    message.success("移除成功")
                    fetchData()
                } else {
                    message.error('移除失败' + res.data.message)
                }
            } catch (error) {
                if (error instanceof Error) {
                    message.error(error.message)
                } else {
                    message.error('移除成员过程中发生未知错误')
                }
            }
        },
        onCancel() {
            message.info('已取消移除操作')
        },
    });
}

/**
 * 编辑空间角色
 */
const editSpaceRole = async (value: any, record: any) => {
    try {
        const res = await editSpaceUserUsingPost({
            id: record.id,
            spaceRole: value
        })
        if (res.data.code === 0) {
            message.success("修改成功")
        } else {
            message.error("修改失败" + res.data.message)
        }
    } catch (error) {
        message.error("修改失败" + error.message)
    }
}
</script>





<style scoped></style>
