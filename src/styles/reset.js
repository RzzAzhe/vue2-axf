window.onload = window.onresize = function () {
  var windowW = document.body.clientWidth
  var maxWidth = 750
  var designWidth = 320
  
  if (windowW > maxWidth) {
    windowW = maxWidth
    document.body.style.maxWidth = maxWidth + 'px'
    document.body.style.margin = '0 auto'
    document.body.style.position = 'relative'
    document.body.style.backgroundColor = '#f5f5f5'
  } else {
    document.body.style.maxWidth = '100%'
    document.body.style.margin = '0'
    document.body.style.backgroundColor = '#fff'
  }
  
  var htmlPx = windowW / designWidth * 10
  document.getElementsByTagName('html')[0].style.fontSize = htmlPx + 'px'
}