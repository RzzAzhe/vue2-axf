<template>
  <div id="app">
    <TabBar v-show="tabBarShow"/>
    <!-- 缓存组件,created只触发一次啦 -->
    <keep-alive>
      <router-view  v-if="!$route.meta.notKeepAlive"></router-view>
    </keep-alive>
    <!-- 设置不缓存的页面 -->
    <router-view v-if="$route.meta.notKeepAlive"></router-view>
  </div>
</template>

<script>
import TabBar from '@/components/TabBar/TabBar'
import api from '@/api'

const bannerColors = [
  { start: '#ff9a9e', end: '#fecfef' },
  { start: '#a18cd1', end: '#fbc2eb' },
  { start: '#fbc2eb', end: '#a6c1ee' },
  { start: '#84fab0', end: '#8fd3f4' },
  { start: '#ffecd2', end: '#fcb69f' }
]

function generateGradient (seed, type = 'banner') {
  const hash = (s) => {
    let h = 0
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) - h) + s.charCodeAt(i)
      h = h & h
    }
    return Math.abs(h)
  }
  
  const index = hash(String(seed)) % bannerColors.length
  const colors = bannerColors[index]
  
  if (type === 'banner') {
    return `linear-gradient(135deg, ${colors.start} 0%, ${colors.end} 100%)`
  }
  return `linear-gradient(135deg, ${colors.start} 0%, ${colors.end} 100%)`
}

function getProductImages (product, index) {
  const hash = (s) => {
    let h = 0
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) - h) + s.charCodeAt(i)
      h = h & h
    }
    return Math.abs(h)
  }
  
  const colorIndex = hash(String(index)) % bannerColors.length
  const colors = bannerColors[colorIndex]
  
  return {
    min: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cdefs%3E%3ClinearGradient id='g${index}' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:${encodeURIComponent(colors.start)}'/%3E%3Cstop offset='100%25' style='stop-color:${encodeURIComponent(colors.end)}'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect fill='url(%23g${index})' width='200' height='200'/%3E%3Ctext x='100' y='110' font-family='Arial' font-size='14' fill='%23555' text-anchor='middle'%3E商品图片%3C/text%3E%3C/svg%3E`,
    max: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='800'%3E%3Cdefs%3E%3ClinearGradient id='g${index}m' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:${encodeURIComponent(colors.start)}'/%3E%3Cstop offset='100%25' style='stop-color:${encodeURIComponent(colors.end)}'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect fill='url(%23g${index}m)' width='800' height='800'/%3E%3Ctext x='400' y='420' font-family='Arial' font-size='32' fill='%23555' text-anchor='middle'%3E商品图片%3C/text%3E%3C/svg%3E`
  }
}

export default {
  name: 'app',
  data () {
    return {
      categories: [],
      products: []
    }
  },
  created () {
    this.loading.open({
      text: '加载中...',
      spinnerType: 'fading-circle'
    })
    let that = this
    async function getData () {
      try {
        let result = await that.$http.get(api.host + '/categories')
        that.categories = result.data
        let res = await that.$http.get(api.host + '/products')
        that.products = res.data
        that.processImages()
        that.computedCategories()
        that.loading.close()
      } catch (err) {
        console.error('加载数据失败:', err)
        that.loading.close()
      }
    }
    getData()
  },
  components: {
    TabBar
  },
  methods: {
    processImages () {
      this.categories.forEach((cat, index) => {
        if (!cat.category_img || cat.category_img.includes('dummyimage.com')) {
          const hash = (s) => {
            let h = 0
            for (let i = 0; i < s.length; i++) {
              h = ((h << 5) - h) + s.charCodeAt(i)
              h = h & h
            }
            return Math.abs(h)
          }
          const colorIndex = hash(String(index + 100)) % bannerColors.length
          const colors = bannerColors[colorIndex]
          cat.category_img = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='150'%3E%3Cdefs%3E%3ClinearGradient id='gc${index}' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:${encodeURIComponent(colors.start)}'/%3E%3Cstop offset='100%25' style='stop-color:${encodeURIComponent(colors.end)}'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect fill='url(%23gc${index})' width='600' height='150'/%3E%3Ctext x='300' y='85' font-family='Arial' font-size='20' fill='%23555' text-anchor='middle'%3E${encodeURIComponent(cat.name || '分类')}%3C/text%3E%3C/svg%3E`
        }
      })
      this.products.forEach((product, index) => {
        product.imgs = getProductImages(product, index)
      })
    },
    computedCategories () {
      let products = this.products
      let categories = this.categories
      for (let i = 0; i < products.length; i++) {
        for (let j = 0; j < categories.length; j++) {
          if (categories[j].id === products[i].categoryId) {
            categories[j].products.push(products[i])
          }
        }
      }
      this.$store.commit('SAVE_COMPUTED_CATEGORIES', categories)
    }
  },
  computed: {
    tabBarShow () {
      return this.$store.state.tabBarShow
    }
  }
}
</script>
