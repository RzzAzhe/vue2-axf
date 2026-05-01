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

function replaceDummyImage (url, seed = 0, width = 300, height = 200) {
  if (!url) return url
  if (url.includes('dummyimage.com')) {
    return `https://picsum.photos/seed/${seed + 1000}/${width}/${height}`
  }
  return url
}

function getProductImages (product, index) {
  const baseSeed = index * 10
  return {
    min: `https://picsum.photos/seed/${baseSeed + 1}/200/200`,
    max: `https://picsum.photos/seed/${baseSeed + 2}/800/800`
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
      let result = await that.$http.get(api.host + '/categories')
      that.categories = result.data
      let res = await that.$http.get(api.host + '/products')
      that.products = res.data
      that.processImages()
      that.computedCategories()
      that.loading.close()
    }
    getData()
  },
  components: {
    TabBar
  },
  methods: {
    processImages () {
      this.categories.forEach((cat, index) => {
        cat.category_img = replaceDummyImage(cat.category_img, index * 100, 600, 150)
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
