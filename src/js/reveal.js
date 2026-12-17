(function(){var io='IntersectionObserver'in window;function watch(els,cb){if(!io){els.forEach(cb);return}var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){cb(e.target);o.unobserve(e.target)}})},{threshold:.12});els.forEach(function(x){o.observe(x)})}
function run(){watch([].slice.call(document.querySelectorAll('.rv,#bxThird')),function(x){x.classList.add('in')})}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',run):run()})();
