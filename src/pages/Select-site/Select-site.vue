<template>
  <div class="select-site">
    <HeaderGray back="true">
      <input type="search" class="title-form" placeholder="请输入地址" maxlength="20" v-model="searchKey" @input="bindsearch">
    </HeaderGray>
    <div class="main">
      <div class="map-placeholder">
        <div class="map-icon">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="#ff6b6b">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
        </div>
        <p class="map-title">{{ selectedCity }}</p>
        <p class="map-subtitle">请从下方列表选择地址或搜索</p>
      </div>
      <div class="pois-list">
        <div class="list-header">
          <span class="list-title">热门地点</span>
          <span class="list-count">共 {{ filteredResults.length }} 个地点</span>
        </div>
        <ul v-if="filteredResults.length > 0">
          <li class="spline-bottom" v-for="(item, index) in filteredResults" :key="index" @click="addSite(item)">
            <div class="pois-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="#999">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
            </div>
            <div class="pois-content">
              <p class="pois-item-name">{{ item.name }}</p>
              <p class="theme-font-gray">{{ item.address }}</p>
            </div>
            <div class="pois-arrow">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="#ccc">
                <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/>
              </svg>
            </div>
          </li>
        </ul>
        <div class="no-results" v-else>
          <svg viewBox="0 0 24 24" width="48" height="48" fill="#ccc">
            <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
          <p>未找到相关地点</p>
          <p class="subtitle">请尝试其他关键词</p>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import api from '@/api'
import _ from 'underscore'
import HeaderGray from '@/components/Header-gray/Header-gray'

export default {
  components: {
    HeaderGray
  },
  data () {
    return {
      citys: [],
      results: [],
      searchKey: ''
    }
  },
  created () {
    if (this.selectedCity === '') {
      this.$msg('提示', '您没有选择城市')
        .then(action => {
          this.$router.push('/add-site')
        })
    } else {
      this.$http.get(api.host + '/citys')
        .then(res => {
          this.citys = res.data
          this.results = this.citys.filter(item => item.city === this.selectedCity)
        })
        .catch(err => {
          console.error('加载城市数据失败:', err)
          this.results = this.getFallbackData()
        })
    }
  },
  methods: {
    getFallbackData () {
      const fallback = {
        '北京市': [
          { name: '天安门', address: '北京市东城区长安街', x: 116.403963, y: 39.915119 },
          { name: '故宫博物院', address: '北京市东城区景山前街4号', x: 116.397027, y: 39.916647 },
          { name: '王府井', address: '北京市东城区王府井大街', x: 116.410889, y: 39.914521 }
        ],
        '深圳市': [
          { name: '灵芝', address: '深圳市宝安区创业二路', x: 113.910988, y: 22.5754 },
          { name: '华强北', address: '深圳市福田区华强北路', x: 114.084988, y: 22.5431 },
          { name: '南山科技园', address: '深圳市南山区科技园', x: 113.946328, y: 22.5395 }
        ],
        '广州市': [
          { name: '天河城', address: '广州市天河区天河路208号', x: 113.328756, y: 23.131467 },
          { name: '北京路步行街', address: '广州市越秀区北京路', x: 113.266883, y: 23.123474 },
          { name: '珠江新城', address: '广州市天河区珠江新城', x: 113.324856, y: 23.122878 }
        ]
      }
      return fallback[this.selectedCity] || []
    },
    addSite (siteObj) {
      const storeObj = {
        name: siteObj.name,
        address: siteObj.address,
        location: {
          lat: siteObj.y,
          lng: siteObj.x
        }
      }
      this.$store.commit('SAVE_SELECTED_SITEOBJ', storeObj)
      this.$store.commit('SAVE_SELECTED_SITE', siteObj.name)
      this.$store.commit('SAVE_SELECTED_X', siteObj.x)
      this.$store.commit('SAVE_SELECTED_Y', siteObj.y)
      this.$router.go(-1)
    },
    bindsearch: _.debounce(function () {
      const input = this.searchKey
      if (!input || input.trim() === '') {
        this.results = this.citys.filter(item => item.city === this.selectedCity)
        return
      }
      const keyword = input.trim().toLowerCase()
      this.results = this.citys.filter(item => {
        return item.city === this.selectedCity && (
          item.name.toLowerCase().includes(keyword) ||
          (item.address && item.address.toLowerCase().includes(keyword))
        )
      })
    }, 300)
  },
  computed: {
    selectedCity () {
      return this.$store.state.selectedCity
    },
    filteredResults () {
      return this.results
    }
  }
}
</script>
<style lang="less" scoped>
.title-form{
  border: 1px solid #e0e0e0;
  border-radius: .3rem;
  height: 2.6rem;
  line-height: 2.6rem;
  padding-left: 2.4rem;
  background: url('./images/search.png') .6rem center no-repeat;
  -webkit-background-size: 1.3rem;
  background-size: 1.3rem;
  text-align: left;
}
.main {
  position: absolute;
  top: 4.4rem;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  flex-direction: column;
}
.map-placeholder {
  height: 16rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  .map-icon {
    margin-bottom: 1rem;
  }
  .map-title {
    font-size: 1.8rem;
    font-weight: bold;
    margin-bottom: 0.5rem;
  }
  .map-subtitle {
    font-size: 1.2rem;
    opacity: 0.8;
  }
}
.pois-list {
  flex: 1;
  background-color: #fff;
  overflow-y: scroll;
  .list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    background: #f8f8f8;
    border-bottom: 1px solid #eee;
    .list-title {
      font-size: 1.4rem;
      font-weight: bold;
      color: #333;
    }
    .list-count {
      font-size: 1.2rem;
      color: #999;
    }
  }
  li{
    cursor: pointer;
    padding: 1.2rem 1.5rem;
    font-size: 1.4rem;
    display: flex;
    align-items: center;
    &:active {
      background: #f5f5f5;
    }
    .pois-icon {
      margin-right: 1rem;
      flex-shrink: 0;
    }
    .pois-content {
      flex: 1;
      min-width: 0;
    }
    .pois-item-name{
      line-height: 2.2rem; 
      color: #333;
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .theme-font-gray {
      font-size: 1.2rem;
      color: #999;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .pois-arrow {
      flex-shrink: 0;
      margin-left: 1rem;
    }
    &:first-child{
      .pois-item-name{
        color:#f40;
        padding-left: 1.6rem;
        background: url("./images/pois.png") left center no-repeat;
        -webkit-background-size: auto 60%;
        background-size: auto 60%;
      }
    }
  }
}
.no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  color: #999;
  p {
    margin-top: 1rem;
    font-size: 1.4rem;
    &.subtitle {
      font-size: 1.2rem;
      margin-top: 0.5rem;
    }
  }
}
</style>
