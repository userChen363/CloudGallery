<template>
  <div id="userRegesiterPage">
    <h2 class="title">云图库-用户注册</h2>
    <div class="desc">企业级智能协同云图库</div>
    <a-form :model="formState" autocomplete="off" @finish="handelSubmit">
      <a-form-item name="userAccount" :rules="[{ required: true, message: '请输入账号' }]">
        <a-input v-model:value="formState.userAccount" placeholder="请输入账号" />
      </a-form-item>

      <a-form-item
        name="userPassword"
        :rules="[
          { required: true, message: '请输入密码' },
          { min: 8, message: '密码长度不得小于8位数' },
        ]"
      >
        <a-input-password v-model:value="formState.userPassword" placeholder="请输入密码" />
      </a-form-item>

      <a-form-item
        name="checkPassword"
        :rules="[
          { required: true, message: '确认密码' },
          { min: 8, message: '确认密码不得小于8位数' },
        ]"
      >
        <a-input-password v-model:value="formState.checkPassword" placeholder="请确认密码" />
      </a-form-item>

      <a-form-item name="userAvatar" label="用户头像">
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
            <div class="ant-upload-text">上传头像</div>
          </div>
        </a-upload>
      </a-form-item>
      <div class="tips">
        已有账号？
        <router-link to="/user/login">去登录</router-link>
      </div>
      <a-form-item>
        <a-button type="primary" html-type="submit" style="width: 100%">注册</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>
<script lang="ts" setup>
import { userLoginUsingPost, userRegisterUsingPost } from '@/api/userController'
import { message } from 'ant-design-vue'
import { reactive, ref } from 'vue'
import { useUserLoingStore } from '@/stores/useUserLoginStore'
import router from '@/router'
import { uploadAvatarUsingPost } from '@/api/publicFileController'
const loginUserStore = useUserLoingStore()

const formState = reactive<API.UserRegisterRequest>({
  userAccount: '',
  userPassword: '',
  checkPassword: '',
  userAvatar: '',
})

const fileList = ref([])
const loading = ref<boolean>(false)

/**
 * 2. 实现自定义请求处理函数
 * 这个函数会完全替代组件默认的上传行为。
 * @param options 参数包含了需要上传的文件对象。
 */
const handleCustomRequest = async (options: any) => {
  const { file } = options
  loading.value = true
  try {
    // 调用您生成的API函数
    const res = await uploadAvatarUsingPost({}, file as File)

    if (res.data.code === 0 && res.data.data) {
      // 如果上传成功，用返回的URL更新表单状态
      formState.userAvatar = res.data.data
      message.success('头像上传成功')
    } else {
      message.error(res.data.message || '头像上传失败')
    }
  } catch (error: any) {
    message.error('头像上传失败：' + error.message)
  } finally {
    loading.value = false
  }
}

/**
 * 上传前的校验逻辑（这部分保持不变）
 * @param file
 */
const beforeUpload = (file: UploadProps['fileList'][number]) => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
  if (!isJpgOrPng) {
    message.error('你只能上传 JPG/PNG 格式的图片!')
  }
  const isLt2M = file.size / 1024 / 1024 < 4
  if (!isLt2M) {
    message.error('图片大小不能超过 4MB!')
  }
  return isJpgOrPng && isLt2M
}

/**
 * 表单提交
 * @param values
 */
const handelSubmit = async (values: any) => {
  // 校验两次输入的密码是否一致
  if (values.userPassword !== values.checkPassword) {
    message.error('两次输入的密码不一致')
    return
  }
  // console.log("登录按钮被调用" + JSON.stringify(values));
  try {
    const res = await userRegisterUsingPost(values)
    if (res.data.code === 0 && res.data.data) {
      // 注册成功，跳转到登录页面
      await loginUserStore.fetchLoginuser()
      message.success('注册成功')
      router.push({
        path: '/user/login',
        replace: true,
      })
    } else {
      message.error('注册失败' + res.data.message)
    }
  } catch (e) {
    message.error('注册失败' + e)
  }
}
</script>

<style scoped>
#userRegesiterPage {
  max-width: 360px;
  margin: 0 auto;
  /* border: 1px solid; */
}

.title {
  text-align: center;
  margin-bottom: 16px;
}

.desc {
  color: #bbb;
  text-align: center;
  margin-bottom: 16px;
}

.tips {
  text-align: right;
  font-size: 13px;
  color: #bbb;
  margin-bottom: 16px;
}
</style>
