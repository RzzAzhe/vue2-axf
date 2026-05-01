<template>
  <header>
    <div class="header-content">
      <span class="location">{{ locationName }}</span>
    </div>
    <div class="search-box">
      <input 
        type="text" 
        class="search-input" 
        placeholder="搜索商品、分类" 
        v-model="searchKeyword"
        @keyup.enter="doSearch"
      >
      <span class="search-btn" @click="doSearch">搜索</span>
    </div>
  </header>
</template>
<script>
export default {
  data () {
    return {
      searchKeyword: '',
      locationName: '人民公园'
    }
  },
  methods: {
    doSearch () {
      if (this.searchKeyword.trim()) {
        this.$router.push({
          path: '/category',
          query: {
            keyword: this.searchKeyword.trim()
          }
        })
        this.searchKeyword = ''
      }
    }
  }
}
</script>
<style lang="less" scoped>
@import url("../../styles/var.less");
@import url("../../styles/mixin.less");

header{
  position: fixed;
  top: 0;
  width: 100%;
  height: 4.5rem;
  z-index: 3;
  background-color: @color-background;
  display: flex;
  align-items: center;
  padding: 0 1rem;
  box-sizing: border-box;
}
.header-content{
  display: flex;
  align-items: center;
  margin-right: 1rem;
}
.location{
  font-weight: 700;
  font-size: 1.3rem;
  color: #333;
  &:after{
    content: "▼";
    font-size: 0.8rem;
    margin-left: 0.3rem;
    color: #666;
  }
}
.search-box{
  flex: 1;
  display: flex;
  align-items: center;
  background-color: #fff;
  border-radius: 2rem;
  padding: 0.2rem 0.5rem 0.2rem 1rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.search-input{
  flex: 1;
  border: none;
  outline: none;
  font-size: 1.2rem;
  color: #333;
  background: transparent;
  &::placeholder{
    color: #999;
  }
}
.search-btn{
  padding: 0.5rem 1.2rem;
  background-color: @color-background;
  color: #333;
  border-radius: 1.5rem;
  font-size: 1.1rem;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
  &:hover{
    opacity: 0.8;
  }
}
</style>
