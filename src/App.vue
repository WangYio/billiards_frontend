<template>
  <router-view />
</template>

<script setup></script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 移动端全局样式 */
@media (max-width: 768px) {
  .el-container {
    flex-direction: column;
  }
  .el-header, .el-footer {
    height: auto !important;
    padding: 12px !important;
  }
  .el-main {
    padding: 16px !important;
  }
  .el-card {
    margin-bottom: 16px !important;
  }
  .el-table {
    font-size: 12px;
  }
}
</style>