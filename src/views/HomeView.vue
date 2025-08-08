<template>
  <div id="HomeView">
    <!-- 搜索框 -->
    <div class="search-bar">
      <a-input-search placeholder="从海量图片中搜索" allow-clear v-model:value="searchParams.searchText" enter-button="搜索"
        size="large" @search="doSearch" />
    </div>

    <!-- 分类 + 标签 -->
    <a-tabs v-model:activeKey="selectedCategory" @change="doSearch">
      <a-tab-pane key="all" tab="全部" />
      <a-tab-pane v-for="category in categoryList" :key="category" :tab="category" />
    </a-tabs>
    <div class="tags-bar">
      <span style="margin-right: 8px">标签：</span>
      <a-space :size="[0, 8]" wrap>
        <a-checkable-tag v-for="(tag, index) in tagList" :key="tag" v-model:checked="selectedTagList[index]"
          @change="doSearch">
          {{ tag }}
        </a-checkable-tag>
      </a-space>
    </div>

    <!-- 图片列表 -->
    <PictureList :dataList="dataList" :loading="loading" />
    <a-pagination style="text-align: right" v-model:current="searchParams.current"
      v-model:pageSize="searchParams.pageSize" :total="total" @change="onPageChange" />

    <!-- <a-list :grid="{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 5, xxl: 6 }" :data-source="dataList"
      :pagination="pagination" :loading="loading">
      <template #renderItem="{ item: picture }">
        <a-list-item style="padding: 0">

          <a-card hoverable @click="doClickPicture(picture)" style="border-radius: 8px">
            <template #cover>
              <img style="height: 180px; object-fit: cover" :alt="picture.name" :src="picture.url" />
            </template>
<a-card-meta :title="picture.name">
  <template #description>
                <a-flex>
                  <a-tag color="green">
                    {{ picture.category ?? '默认' }}
                  </a-tag>
                  <a-tag v-for="tag in picture.tags" :key="tag">
                    {{ tag }}
                  </a-tag>
                </a-flex>
              </template>
</a-card-meta>
</a-card>
</a-list-item>
</template>
</a-list> -->

  </div>
</template>
<script setup lang="ts">
import PictureList from "@/components/PictureList.vue"
import { onMounted, ref, reactive, computed } from 'vue'
import { message, Select } from 'ant-design-vue'
import { listPictureByPageUsingPost, listPictureTagCategoryUsingGet, listPictureVoByPageUsingPost } from '@/api/pictureController'
import { useRouter } from 'vue-router'
// 定义数据  
const dataList = ref<API.PictureVO[]>([])
// const dataList = ref<API.PictureVO[]>([])
const total = ref(0)
const loading = ref(true)

// 图片搜索
const doSearch = () => {
  // 重置搜索条件  
  searchParams.current = 1
  fetchData()
}
/**
 * 获取标签和分类选项
 */
const categoryList = ref<string[]>([])
const selectedCategory = ref<string>('all')
const tagList = ref<string[]>([])
const selectedTagList = ref<string[]>([])

// 获取标签和分类选项  
const getTagCategoryOptions = async () => {
  const res = await listPictureTagCategoryUsingGet()
  if (res.data.code === 0 && res.data.data) {
    // 转换成下拉选项组件接受的格式  
    categoryList.value = res.data.data.categoryList ?? []
    tagList.value = res.data.data.tagList ?? []
  } else {
    message.error('加载分类标签失败，' + res.data.message)
  }
}

onMounted(() => {
  getTagCategoryOptions()
})

/**
 * 给分类和标签选择框补充选项数据
 */
const getTagCategortyOptions = async () => {
  try {
    const res = await listPictureTagCategoryUsingGet()
    if (res.data.data && res.data.code === 0) {
      tagList.value = (res.data.data.tagList ?? [])
      categoryList.value = (res.data.data.categoryList ?? [])
    } else {
      message.error("加载选项失败" + res.data.message)
    }
  } catch (error) {
    message.error("加载选项失败" + error)
  }
}
onMounted(() => {
  getTagCategortyOptions()
})

// 搜索条件  
const searchParams = reactive<API.PictureQueryRequest>({
  current: 1,
  pageSize: 12,
  sortField: 'createTime',
  sortOrder: 'descend',
})

// 分页参数  
// const pagination = computed(() => {
//   return {
//     current: searchParams.current ?? 1,
//     pageSize: searchParams.pageSize ?? 10,
//     total: total.value,
//     // 切换页号时，会修改搜索参数并获取数据  
//     onChange: (page: number, pageSize: number) => {
//       searchParams.current = page
//       searchParams.pageSize = pageSize
//       fetchData()
//     },
//   }
// })
/**
 * 分页变化处理
 */
const onPageChange = (page: number, pageSize: number) => {
  searchParams.current = page
  searchParams.pageSize = pageSize
  fetchData()
}


// 获取数据  
const fetchData = async () => {
  loading.value = true
  // 转换搜索参数
  const params = {
    ...searchParams,
    tags: [] as string[],
  }
  if (selectedCategory.value !== 'all') {
    params.category = selectedCategory.value
  }
  selectedTagList.value.forEach((useTag, index) => {
    if (useTag) {
      params.tags.push(tagList.value[index])
    }
  })

  const res = await listPictureVoByPageUsingPost(params)
  if (res.data.data) {
    dataList.value = res.data.data.records ?? []
    total.value = res.data.data.total ?? 0
  } else {
    message.error('获取数据失败，' + res.data.message)
  }

  loading.value = false
}
// const fetchData = async () => {
//   loading.value = true
//   // 转换搜索参数  
//   const params = {
//     ...searchParams,
//     tags: [] as string[],
//   }
//   if (selectedCategory.value !== 'all') {
//     params.category = selectedCategory.value
//   }
//   selectedTagList.value.forEach((useTag, index) => {
//     if (useTag) {
//       params.tags.push(tagList.value[index])
//     }
//   })
//   const res = await listPictureVoByPageUsingPost(params)
//   if (res.data.data) {
//     dataList.value = res.data.data.records ?? []
//     total.value = res.data.data.total ?? 0
//   } else {
//     message.error('获取数据失败，' + res.data.message)
//   }
//   loading.value = false
// }


// 页面加载时请求一次  
onMounted(() => {
  fetchData()
})


/**
 * 点击图片跳转
 */
const router = useRouter()
const doClickPicture = (picture: API.PictureVO) => {
  // console.log(JSON.stringify(picture) + "5555555555555");

  const pictureId = picture.id
  router.push({
    path: `/picture/${pictureId}`,
  })
}
</script>


<style scoped>
#HomeView {
  margin-bottom: 16px;
}


#HomeView .search-bar {
  max-width: 400px;
  margin: 0 auto 16px;
}

#HomeView .tags-bar {
  margin: 16px;
}
</style>