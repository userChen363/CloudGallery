<template>
    <div>
        <a-modal v-model:open="visible" title="图片分享" :footer="false" @cancel="closeModal">
            <h3>复制分享链接</h3>
            <a-typography-link copyable>
                {{ link }}
            </a-typography-link>
            <div style="margin-bottom: 16px" />
            <h3>手机扫码查看</h3>
            <a-qrcode :value="link" />
        </a-modal>
    </div>
</template>
<script lang="ts" setup>
import { defineProps, ref, withDefaults } from 'vue'

/**
 * 定义组件属性类型
 */
interface Props {
    title: string
    link: string
}
/**
 * 给组件指定初始值
 */
const props = withDefaults(defineProps<Props>(), {
    title: () => '分享',
    link: () => 'https://laoyujianli.com/share/yupi',
})
const visible = ref<boolean>(false);
const openModal = () => {
    visible.value = true;
}

const closeModal = () => {
    visible.value = false;
}

// 暴露函数给父组件
defineExpose({
    openModal,
});


</script>
