<template>
    <div id="gloablHeader">

        <a-row :wrap="false">
            <a-col flex="200px"> <router-link to="/">
                    <div class="title-bar">
                        <img src="../assets//sicuntong.png" alt="logo">
                        <div class="title">智能协同云图库</div>
                    </div>
                </router-link>
            </a-col>

            <a-col flex="auto">
                <a-menu v-model:selectedKeys="current" mode="horizontal" :items="items" @click="doMenuClick" />
            </a-col>

            <!-- 用户信息展示 -->
            <a-col flex="120px">
                <div class="user-login-status">
                    <div v-if="userLoginUserStore.loginUser.id">
                        <a-dropdown>
                            <a-space>
                                <a-avatar :src="userLoginUserStore.loginUser.userAvatar" />
                                {{ userLoginUserStore.loginUser.userName ?? "无名" }}
                            </a-space>

                            <template #overlay>
                                <a-menu>
                                    <a-menu-item @click="doLoginOut">
                                        <LogoutOutlined />
                                        退出登录
                                    </a-menu-item>
                                    <a-menu-item>
                                        <router-link to="/my_space">
                                            <UserOutlined />
                                            个人空间
                                        </router-link>

                                    </a-menu-item>
                                </a-menu>
                            </template>
                        </a-dropdown>

                    </div>
                    <div v-else>
                        <a-button type="primary" href="/user/login">登录</a-button>
                    </div>

                </div>
            </a-col>

        </a-row>

    </div>
</template>


<script lang="ts" setup>
import { computed, h, ref } from 'vue';
import { HomeOutlined, LogoutOutlined, UserOutlined } from '@ant-design/icons-vue';
import { message, type MenuProps } from 'ant-design-vue';
import { useRouter } from 'vue-router';

import { useUserLoingStore } from '../stores/useUserLoginStore'
import { userLogoutUsingPost } from '@/api/userController';
import { objectType } from 'ant-design-vue/es/_util/type';
const userLoginUserStore = useUserLoingStore();

const router = useRouter()
// const items = ref<MenuProps['items']>();
const oringItms = [
    {
        key: '/',
        label: "主页",
        title: "主页",
        icon: () => h(HomeOutlined)
    },
    {
        key: '/admin/userManage',
        label: "用户管理",
        title: "用户管理",
    },
    {
        key: '/admin/spaceManage',
        label: "空间管理",
        title: "空间管理",
    },
    {
        key: '/add_picture',
        label: "创建图片",
        title: "创建图片",
    },
    {
        key: '/admin/pictureManage',
        label: "图片管理",
        title: "图片管理",
    },
    {
        key: 'others',
        label: h('a', { href: 'https://www.codefather.cn/', target: '_blank' }, '编程导航'),
        title: '编程导航',
    },
]

// 根据权限过滤菜单
const filterMenus = (menus = [] as MenuProps['items']) => {
    return menus?.filter((menu) => {
        if (menu?.key?.startsWith("/admin")) {
            const loginUser = userLoginUserStore.loginUser
            if (!loginUser || loginUser.userRole !== "admin") {
                return false
            }
        }
        return true
    })
}
const items = computed(() => filterMenus(oringItms))




// 监听路由变化，高亮菜单
const current = ref<string[]>([]);
router.afterEach((to) => {
    current.value = [to.path];
})


// 退出登录
const doLoginOut = async () => {
    const res = await userLogoutUsingPost()
    if (res.data.code === 0) {
        userLoginUserStore.setLoginUser({
            userName: '游客',
        })
        message.success("退出登录成功")
        router.push({
            path: "/user/login"
        })
    } else {
        message.error("退出用户失败" + res.data.message)
    }
}
// 路由跳转事件
const doMenuClick = function ({ key }: { key: string }) {
    router.push({
        path: key
    })
}

</script>

<style scoped>
#gloablHeader .title-bar {
    color: black;
    display: flex;
    align-items: center;
}

.title {
    color: rgb(0, 0, 0);
    margin-left: 16px;
    font-size: 18px;
}

.title-bar img {
    height: 40px;
}
</style>
