import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import UserLoginPage from '../pages/user/UserLoginPage.vue'
import UserRegesiterPage from '../pages/user/UserRegesiterPage.vue'
import UserMagangerPage from '../pages/admin/UserMagangerPage.vue'
import AddPicturePage from '@/pages/AddPicturePage.vue'
import PictureMagangerPage from '@/pages/admin/PictureMagangerPage.vue'
import PictureDetailPage from '@/pages/PictureDetailPage.vue'
import AddPictureBatchPage from "@/pages/AddPictureBatchPage.vue"
import SpaceManage from '@/pages/admin/SpaceManage.vue'
import AddSpacePage from '@/pages/AddSpacePage.vue'
import MySpacePage from '@/pages/MySpacePage.vue'
import SpaceDetailPage from '@/pages/SpaceDetailPage.vue'
import SearchPicturePage from '@/pages/SearchPicturePage.vue'
import SpanceAnalyzePage from '@/pages/SpaceAnalyzePage.vue'
import SpaceUserManage from '@/pages/admin/SpaceUserManage.vue'
import UserUpdateMy from '@/pages/user/UserUpdateMy.vue'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/update/my',
      name: '更新信息',
      component: UserUpdateMy,
    },
    {
      path: '/user/login',
      name: '用户登录',
      component: UserLoginPage,
    },
    {
      path: '/user/register',
      name: '用户注册',
      component: UserRegesiterPage,
    },
    {
      path: '/my_space',
      name: '我的空间',
      component: MySpacePage,
    },

    {
      path: '/admin/userManage',
      name: '用户管理',
      component: UserMagangerPage,
    },
    {
      path: '/admin/spaceManage',
      name: '空间管理',
      component: SpaceManage,
    },
    {
      path: '/add_picture',
      name: '创建图片',
      component: AddPicturePage,
    },
    {
      path: '/add_space',
      name: '创建空间',
      component: AddSpacePage,
    },
    {
      path: '/add_batchpicture',
      name: '批量创建图片',
      component: AddPictureBatchPage,
    },
    {
      path: '/picture/:id',
      name: '图片详情',
      component: PictureDetailPage,
      props: true
    },
    {
      path: '/admin/pictureManage',
      name: '图片管理',
      component: PictureMagangerPage,
    },
    {
      path: '/space/:id',
      name: '空间详情',
      component: SpaceDetailPage,
      props: true,
    },
    {
      path: '/spaceUserManage/:id',
      name: '空间成员管理',
      component: SpaceUserManage,
      props: true,
    },
    {
      path: '/search_picture',
      name: '以图搜图',
      component: SearchPicturePage,
    },
    {
      path: '/space_analyze',
      name: '空间分析',
      component: SpanceAnalyzePage,
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
    },
  ],
})

export default router
