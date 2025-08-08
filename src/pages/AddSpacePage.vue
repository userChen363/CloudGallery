<template>
    <div id="add-Space-page">
        <h2 style="margin-bottom: 16px">
            {{ route.query?.id ? '修改' : '创建' }}{{ SPACE_TYPE_MAP[spaceType] }}
        </h2>


        <!-- 空间信息表单 -->
        <a-form layout="vertical" :model="spaceFormData" @finish="handleSubmit">
            <a-form-item name="name" label="空间名称">
                <a-input v-model:value="spaceFormData.spaceName" placeholder="请输入空间名称" allow-clear />
            </a-form-item>

            <a-form-item label="空间级别" name="category">
                <a-select v-model:value="spaceFormData.spaceLevel" :options="SPACE_LEVEL_OPTIONS" placeholder="请输入空间级别"
                    allow-clear>
                </a-select>
            </a-form-item>

            <a-form-item>
                <a-button type="primary" html-type="submit" style="width:100%" :loading="loading">创建</a-button>
            </a-form-item>
        </a-form>
        <a-card title="空间级别介绍">
            <a-typography-paragraph>
                * 目前仅支持开通普通版，如需升级空间，请联系
                <a href="https://codefather.cn" target="_blank">程序员星宇</a>。
            </a-typography-paragraph>
            <a-typography-paragraph v-for="spaceLevel in spaceLevelList">
                {{ spaceLevel.text }}： 大小 {{ formatSize(spaceLevel.maxSize) }}， 数量
                {{ spaceLevel.maxCount }}
            </a-typography-paragraph>
        </a-card>

    </div>
    <!-- 表单要带name属性 -->
</template>
<script lang="ts" setup>
import { editPictureUsingPost, getPictureVoByIdUsingGet, listPictureTagCategoryUsingGet } from '@/api/pictureController';
import { message } from 'ant-design-vue';
import router from '@/router';
import { computed, onMounted, reactive, ref } from "vue"
import { useRoute } from 'vue-router';
import { SPACE_LEVEL_ENUM, SPACE_LEVEL_OPTIONS, SPACE_TYPE_ENUM, SPACE_TYPE_MAP } from '../constans/space'
import { addSpaceUsingPost, getSpaceByIdUsingGet, listSpaceLevelUsingGet, updateSpaceUsingPost } from '@/api/spaceController';

// 图片表单
const spaceFormData = reactive<API.SpaceAddRequest | API.SpaceUpdateRequest>({
    spaceName: '',
    spaceLevel: SPACE_LEVEL_ENUM.COMMON,
})
const loading = ref(false)

const route = useRoute()


/**
 * 表单提交
 * @param values 
 */

const handleSubmit = async (values: any) => {
    const spaceId = route.query.id
    loading.value = true
    // console.log("spaceFormData:", spaceFormData);
    // console.log("Submitted values:", values);
    let res

    if (spaceId) {//更新

        res = await updateSpaceUsingPost({
            id: spaceId,
            ...spaceFormData
        })
    } else {//创建
        res = await addSpaceUsingPost({
            ...spaceFormData,
            // 提交表单的时候额外传递spaceType字段
            spaceType: spaceType.value,
        })
    }
    if (res.data.code === 0 || res.data.data) {
        message.success("操作成功")
        // 图片创建成功跳转到空间详情页面
        router.push({
            path: `/admin/spaceManage`
        })
        loading.value = false
    } else {
        message.error("空间创建失败" + res.data.message)
    }
    loading.value = false
};

/**
 * 空间类别
 */
const spaceType = computed(() => {
    if (route.query?.type) {
        return Number(route.query?.type)
    }
    return SPACE_TYPE_ENUM.PRIVATE
})

/**
 * 请求后端获取空间级别列表
 */
const spaceLevelList = ref<API.SpaceLevel[]>([])
const fetchSpaceLevelList = async () => {
    try {
        const res = await listSpaceLevelUsingGet()
        if (res.data.data && res.data.code === 0) {
            spaceLevelList.value = res.data.data
        } else {
            message.error("加载空间级别失败" + res.data.message)
        }
    } catch (error) {
        message.error("加载空间级别失败" + error)
    }
}

onMounted(() => {
    fetchSpaceLevelList()
})
/**
 * 格式化空间大小
 */
const formatSize = (size: number) => {
    return size / 1024 / 1024 + " MB"
}
/**
 * 获取旧空间id 然后进行修改
 * 
 */
const oldSpace = ref<API.SpaceVO>()

const getOldSpace = async () => {
    const id = route.query.id
    if (!id) return
    try {
        const res = await getSpaceByIdUsingGet({ id: id })
        if (res.data.code === 0 && res.data.data) {
            oldSpace.value = res.data.data
            spaceFormData.spaceName = oldSpace.value.spaceName
            spaceFormData.spaceLevel = oldSpace.value.spaceLevel
        } else {
            message.error("获取旧空间失败" + res.data.message)
        }
    } catch (error) {
        message.error("获取旧空间失败" + error)
    }
}



onMounted(() => {
    getOldSpace()
})
</script>





<style scoped>
#add-Space-page {
    max-width: 720px;
    margin: 0 auto;
}
</style>
