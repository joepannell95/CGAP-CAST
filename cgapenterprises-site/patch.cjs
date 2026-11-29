// Two fixes for cgapenterprises.com:
// 1. The contact form only showed "Message sent" and sent nothing. It now
//    posts to Netlify Forms (the form already carries data-netlify="true"
//    and its form-name) and shows the confirmation only when that worked,
//    or a note to email info@cgapenterprises.com when it didn't.
// 2. The footer said 2025. It now shows the current year (2026 if scripts
//    are off).
const fs = require('fs')

const OLD_FN = [
  'function handleSubmit(e){',
  '  e.preventDefault();',
  "  document.getElementById('form-success').style.display='block';",
  "  e.target.querySelector('.form-submit').textContent='Sent ✓';",
  "  e.target.querySelector('.form-submit').style.background='var(--green-mid)';",
  '}',
].join('\n')

const NEW_FN = [
  'function handleSubmit(e){',
  '  e.preventDefault();',
  '  var form = e.target;',
  "  var btn = form.querySelector('.form-submit');",
  "  var note = document.getElementById('form-success');",
  '  btn.disabled = true;',
  "  btn.textContent = 'Sending...';",
  "  fetch('/', {",
  "    method: 'POST',",
  "    headers: {'Content-Type': 'application/x-www-form-urlencoded'},",
  '    body: new URLSearchParams(new FormData(form)).toString()',
  '  }).then(function(r){',
  "    if (!r.ok) throw new Error('HTTP ' + r.status);",
  '    note.textContent = "Message sent. We\'ll be in touch shortly.";',
  "    note.style.display = 'block';",
  "    btn.textContent = 'Sent ✓';",
  "    btn.style.background = 'var(--green-mid)';",
  '    form.reset();',
  '  }).catch(function(){',
  '    note.textContent = "That didn\'t go through. Please email info@cgapenterprises.com.";',
  "    note.style.display = 'block';",
  '    btn.disabled = false;',
  "    btn.textContent = 'Send Message →';",
  '  });',
  '}',
].join('\n')

const YEAR_OLD = '© 2025 CGAP Enterprises.'
const YEAR_NEW = '© <span class="js-year">2026</span> CGAP Enterprises.'
const SCRIPT = "<script>document.querySelectorAll('.js-year').forEach(function(e){e.textContent=new Date().getFullYear()})</script>\n</body>"

function swap(html, from, to, expect, what) {
  const found = html.split(from).length - 1
  if (found !== expect) {
    console.error(`${what}: expected ${expect}, found ${found}.`)
    process.exit(1)
  }
  return html.split(from).join(to)
}

let index = fs.readFileSync('site/index.html', 'utf8')
index = swap(index, OLD_FN, NEW_FN, 1, 'index.html contact form handler')
index = swap(index, YEAR_OLD, YEAR_NEW, 5, 'index.html footer year')
index = swap(index, '</body>', SCRIPT, 1, 'index.html end of page')
fs.writeFileSync('site/index.html', index)

let notFound = fs.readFileSync('site/404.html', 'utf8')
notFound = swap(notFound, YEAR_OLD, YEAR_NEW, 1, '404.html footer year')
notFound = swap(notFound, '</body>', SCRIPT, 1, '404.html end of page')
fs.writeFileSync('site/404.html', notFound)

console.log('Contact form now sends to Netlify Forms; footer year is current.')
