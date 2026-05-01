<template>
  <div class="home">
    <HeaderYellow/>
    <div class="main">
      <!-- bannar轮播图 -->
      <div class="bannar">
        <mt-swipe :auto="4000">
          <mt-swipe-item v-for="(item, index) in bannar" :key="item.id">
            <img v-lazy="item.bannar_img">
          </mt-swipe-item>
        </mt-swipe>
      </div>
      <!-- 首页商品列表 -->
      <ul class="acts-category">
        <li class="acts-category-item" v-for="(item, index) in computedCategories" :key="item.id">
          <!-- 列表的标题 -->
          <div class="acts-category-title">
            <span :style="{color: item.color, 'border-color': item.color}">{{item.name}}</span>
            <a href="#/category">更多&gt;</a>
          </div>
          <img class="category-item-banner" :src="item.category_img">
          <ul class="acts-category-item-goodsList">
            <router-link tag="li" v-for="(product, ind) in item.products" :key="product.id" v-if="ind < 3" :to="'/product-item/' + product.id">
              <img v-lazy="product.imgs.min" :ref="'home' + product.id">
              <p class="category-name">{{product.name}}</p>
              <div class="product-specifics">
                <div class="product-specifics-left">
                  <p>{{product.unit}}ml</p>
                  <p>￥{{product.price}}</p>
                </div>
                <!-- 添加到购物车按钮 -->
                <div class="product-specifics-right" @click.stop="addCart(product)">+</div>
              </div>
            </router-link>
          </ul>
        </li>
      </ul>
    </div>
  </div>
</template>
<script>
import HeaderYellow from '@/components/Header-yellow/Header-yellow'
import api from '@/api'

const bannerColors = [
  { start: '#ff9a9e', end: '#fecfef' },
  { start: '#a18cd1', end: '#fbc2eb' },
  { start: '#fbc2eb', end: '#a6c1ee' },
  { start: '#84fab0', end: '#8fd3f4' },
  { start: '#ffecd2', end: '#fcb69f' }
]

function generateBannerImage (index) {
  const hash = (s) => {
    let h = 0
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) - h) + s.charCodeAt(i)
      h = h & h
    }
    return Math.abs(h)
  }
  const colorIndex = hash(String(index + 200)) % bannerColors.length
  const colors = bannerColors[colorIndex]
  
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='350'%3E%3Cdefs%3E%3ClinearGradient id='gb${index}' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:${encodeURIComponent(colors.start)}'/%3E%3Cstop offset='100%25' style='stop-color:${encodeURIComponent(colors.end)}'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect fill='url(%23gb${index})' width='800' height='350'/%3E%3Ctext x='400' y='185' font-family='Arial' font-size='36' fill='%23fff' text-anchor='middle' font-weight='bold'%3E促销活动%3C/text%3E%3Ctext x='400' y='225' font-family='Arial' font-size='18' fill='%23fff' text-anchor='middle'%3E点击查看更多优惠%3C/text%3E%3C/svg%3E`
}

export default {
  data () {
    return {
      bannar: [],
    }
  },
  created () {
    this.$http.get(api.host + '/bannar')
      .then(res => {
        this.bannar = res.data.map((item, index) => {
          let img = item.bannar_img
          if (!img || img.includes('dummyimage.com')) {
            img = generateBannerImage(index)
          }
          return {
            ...item,
            bannar_img: img
          }
        })
      })
  },
  components: {
    HeaderYellow
  },
  computed: {
    computedCategories () {
      return this.$store.state.computedCategories
    },
    user () {
      return this.$store.state.user
    }
  },
  methods: {
    addCart (product) {
      if (this.user.id) {
        product.product_id = product.id
        this.$store.dispatch('addCart', product)
          .then(res => { 
            let pos = this.$refs['home' + product.id][0].getBoundingClientRect()
            let cartPos = this.$store.state.cartPos
            let obj = {
              src: product.imgs.min,
              width: pos.width,
              height: pos.height,
              start: {
                left: pos.left,
                top: pos.top
              },
              end: {
                left: cartPos.left,
                top: cartPos.top
              }
            }
            this.$addCart(obj)
            product.num++
          })
      } else {
        this.$msg('提示', '未登录,请登录')
          .then(action => {
            this.$router.push('/login')
          })
      }
    }
  }
}
</script>
<style lang="less" scoped>
.bannar{
  height: 14rem;
  img{
    width: 100%;
  }
}
.acts-category-item{
  background-color: #fff;
  padding: 1.4rem 0.9rem;
} 
.acts-category-title{
  overflow: hidden;
}
.acts-category-title>span{
  float: left;
  border-left: 0.8rem solid #eb4084;
  color: #eb4084;
  text-indent: 0.6rem;
  font-size: 1.4rem;
}
.acts-category-title>a{
  float: right;
  color: #a6a6a6;
  font-size: 1.3rem;
}
.category-item-banner{
  width: 100%;
  margin: 0.9rem 0;
}
.acts-category-item-goodsList{
  overflow: hidden;
}
.acts-category-item-goodsList>li{
  width: 31.33333%;
  padding: 1% 1%;
  float: left;
  text-align: center;
  font-size: 1.2rem;
}
.acts-category-item-goodsList>li:nth-child(3n-1){
  width: 33.33333%;
  border-left: 0.1rem solid #e5e5e5;
  border-right: 0.1rem solid #e5e5e5;
  box-sizing: border-box;
}
.acts-category-item-goodsList>li>img{
  width: 7.4rem;
  height: 7.4rem;
}
.product-specifics{
  overflow: hidden;
  margin-top: 2rem;
}
.product-specifics-left{
  float: left;
  text-align: left;
}
.product-specifics-right{
  float: right;
  width: 3rem;
  height: 3rem;
  border: 0.1rem solid #dee0dd;
  border-radius: 50%;
  font-size: 2rem;
  color: #ff3910;
  text-align: center;
  line-height: 3rem;
}
.product-specifics-left>p:nth-child(1){
  color: #acacac;
}
.product-specifics-left>p:nth-child(2){
  color: #e44619;
}
.category-name{
  white-space: nowrap;
  text-overflow:ellipsis;
  overflow: hidden;
  vertical-align: top;
  text-align: -webkit-match-parent;
}
</style>


