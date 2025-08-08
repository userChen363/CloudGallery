import router from "@/router"
import { useUserLoingStore } from "./stores/useUserLoginStore"
import { message } from "ant-design-vue"

// 是否为首次获取用户登录信息=
let firstFetchLoginUser = true

/**
 * 全局权限校验，每次切换页面时都会执行
 */
router.beforeEach(async (to, form, next) => {
    const loginUserStore = useUserLoingStore()
    let loginUser = loginUserStore.loginUser
    // 确保页面刷新、首次加载时，能等待后端返回用户信息后再校验
    if (firstFetchLoginUser) {
        await loginUserStore.fetchLoginuser()
        loginUser = loginUserStore.loginUser
        firstFetchLoginUser = false
    }
    const toUrl = to.fullPath
    // 可以自定义权限校验逻辑，比如管理员才能访问 、/admin开头的路由
    if (toUrl.startsWith("/admin")) {
        if (!loginUser || loginUser.userRole !== "admin") {
            message.error("没有权限")
            next(`/user/login?redirect=${to.fullPath}`)
            return
        }
    }
    next()
})