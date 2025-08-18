<template>
  <div class="update-my-page">
    <h2 class="title">个人信息</h2>
    <a-form :model="formState" autocomplete="off" @finish="handleSubmit">
      <a-form-item name="userAvatar" label="头像">
        <a-upload
          v-model:file-list="fileList"
          name="file"
          list-type="picture-card"
          class="avatar-uploader"
          :show-upload-list="false"
          :before-upload="beforeUpload"
          :custom-request="handleCustomRequest"
        >
          <img
            v-if="formState.userAvatar"
            :src="formState.userAvatar"
            alt="avatar"
            style="width: 100%"
          />
          <div v-else>
            <loading-outlined v-if="loading"></loading-outlined>
            <plus-outlined v-else></plus-outlined>
            <div class="ant-upload-text">更换头像</div>
          </div>
        </a-upload>
      </a-form-item>

      <a-form-item name="userName" label="昵称">
        <a-input v-model:value="formState.userName" placeholder="请输入新的昵称" />
      </a-form-item>

      <a-form-item name="userProfile" label="简介">
        <a-textarea v-model:value="formState.userProfile" placeholder="介绍一下自己吧" />
      </a-form-item>

      <a-form-item name="currentPassword" label="当前密码">
        <a-input-password
          v-model:value="formState.currentPassword"
          placeholder="如需修改密码，请输入当前密码"
        />
      </a-form-item>

      <a-form-item
        name="newPassword"
        label="新密码"
        :rules="[{ min: 8, message: '新密码长度不得小于8位数' }]"
      >
        <a-input-password v-model:value="formState.newPassword" placeholder="留空则不修改密码" />
      </a-form-item>

      <a-form-item name="checkNewPassword" label="确认新密码">
        <a-input-password
          v-model:value="formState.checkNewPassword"
          placeholder="请再次输入新密码"
        />
      </a-form-item>

      <a-form-item>
        <a-button type="primary" html-type="submit" style="width: 100%">保存修改</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref, onMounted } from 'vue'
import { message, UploadProps } from 'ant-design-vue'
import { useUserLoingStore } from '@/stores/useUserLoginStore'
import { updateMyUserUsingPost } from '@/api/userController'
import { uploadAvatarUsingPost } from '@/api/publicFileController'
import { PlusOutlined, LoadingOutlined } from '@ant-design/icons-vue'
import router from '@/router'

// 获取用户状态管理
const loginUserStore = useUserLoingStore()
const loginUserInfo = loginUserStore.loginUser

// 表单数据模型
const formState = reactive<API.UserUpdateMyRequest>({
  userName: '',
  userAvatar: '',
  userProfile: '',
  userPassword: '', // 默认为空，表示不修改密码
})

// -- 数据回显 --
// onMounted 是 Vue3 的生命周期钩子，在组件挂载到页面后执行
onMounted(() => {
  if (loginUserInfo) {
    // 将当前登录用户的信息填充到表单中
    formState.userName = loginUserInfo.userName
    formState.userAvatar = loginUserInfo.userAvatar
    formState.userProfile = loginUserInfo.userProfile
  } else {
    // 如果没有登录信息，可以提示用户或跳转到登录页
    message.warn('请先登录')
    router.push('/user/login')
  }
})

// -- 头像上传相关逻辑 (与注册页基本一致) --
const fileList = ref([])
const loading = ref<boolean>(false)

const handleCustomRequest = async (options: any) => {
  const { file } = options
  loading.value = true
  try {
    const res = await uploadAvatarUsingPost({}, file as File)
    if (res.data.code === 0 && res.data.data) {
      formState.userAvatar = res.data.data
      message.success('新头像上传成功')
    } else {
      message.error(res.data.message || '头像上传失败')
    }
  } catch (error: any) {
    message.error('头像上传失败：' + error.message)
  } finally {
    loading.value = false
  }
}

const beforeUpload = (file: UploadProps['fileList'][number]) => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
  if (!isJpgOrPng) {
    message.error('只能上传 JPG/PNG 格式的图片!')
  }
  const isLt2M = file.size / 1024 / 1024 < 4
  if (!isLt2M) {
    message.error('图片大小不能超过 4MB!')
  }
  return isJpgOrPng && isLt2M
}

// -- 表单提交逻辑 --
const handleSubmit = async (values: API.UserUpdateMyRequest) => {
  try {
    const res = await updateMyUserUsingPost(values)
    if (res.data.code === 0 && res.data.data) {
      message.success('个人信息更新成功')
      // 更新成功后，需要重新获取最新的用户信息
      await loginUserStore.fetchLoginuser()
      // 可以选择跳转到个人中心页或停留在当前页
      router.push('/')
    } else {
      message.error('更新失败：' + res.data.message)
    }
  } catch (e: any) {
    message.error('更新失败：' + e.message)
  }
}
</script>

<style scoped>
.update-my-page {
  max-width: 480px; /* 可以比注册页宽一些，以容纳标签 */
  margin: 40px auto;
}

.title {
  text-align: center;
  margin-bottom: 24px;
}

/* 确保上传组件样式正确 */
.avatar-uploader .ant-upload {
  width: 128px;
  height: 128px;
}
</style>
