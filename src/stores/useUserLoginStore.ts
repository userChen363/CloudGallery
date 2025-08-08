import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { getLoginUserUsingGet } from '@/api/userController';


/**
 * 用户登录信息的存储状态
 */
export const useUserLoingStore = defineStore('loginUser', () => {
    /**
     * 定义用户登录信息
     */
    const loginUser = ref<API.LoginUserVO>({
        userName: "未登录"
    })



    /**
     * 远程获取用户登录信息
     */
    async function fetchLoginuser() {
        const res = await getLoginUserUsingGet();
        if (res.data.code === 0 && res.data.data) {
            setLoginUser(res.data.data)
        }

        // //模拟用户登录
        // setTimeout(() => {
        //     setLoginUser({
        //         userName: "admin",
        //         id: 123465
        //     })
        // }, 3000)
    }


    /**
     * 
     * @param newLoginUser 
     * 设置用户登录信息
     */
    function setLoginUser(newLoginUser: any) {
        loginUser.value = newLoginUser
    }
    return { loginUser, fetchLoginuser, setLoginUser }

})

