const scenes = [...document.querySelectorAll('.scene')]
let current = 0
for (const button of document.querySelectorAll('[data-step]'))
  button.onclick = () => {
    scenes[current].hidden = true
    current = (current + Number(button.dataset.step) + scenes.length) % scenes.length
    const scene = scenes[current]
    scene.classList.add('changed')
    scene.hidden = false
    document.querySelector('#caption').textContent = scene.dataset.title
    document.querySelector('#position').textContent = String(current + 1).padStart(2, '0')
    document.querySelector('#track').dataset.index = current
  }
