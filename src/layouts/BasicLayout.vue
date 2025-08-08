<template>

    <div id="basic-layout">
        <a-layout style="min-height: 100vh;">
            <a-layout-header class="header">
                <GlobalHeader></GlobalHeader>
            </a-layout-header>

            <a-layout>
                <GlobalSider></GlobalSider>
                <a-layout-content class="content">
                    <router-view></router-view>
                </a-layout-content>
            </a-layout>


            <a-layout-footer class="footer">
                <a href="https://www.codefather.cn/" target="_blank">智能协同云图库 by 编程导航</a> ©2023 Created by
            </a-layout-footer>
        </a-layout>
    </div>

</template>

<script setup lang="ts">
import GlobalHeader from '@/components/GlobalHeader.vue';
import GlobalSider from '@/components/GlobalSider.vue';

</script>

<style scoped>
.header {
    background-color: #fff;
    padding: 0 20px;
    box-shadow: 0 2px 8px #f0f1f2;
    margin-bottom: 16px;
    padding-inline: 20px;
}

.content {
    padding: 20px;
    background-color: linear-gradient(to right, #eceaea, #fff);
    margin-bottom: 50px;
}

.footer {
    text-align: center;
    background-color: #efefef;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
}
</style>