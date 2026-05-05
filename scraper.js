const puppeteer = require('puppeteer');
const fs = require('fs');

async function scraper() {
    const browser = await puppeteer.launch({ headless: false, args: ['--disable-extensions'] });
    const page = await browser.newPage();
    await page.goto('http://quotes.toscrape.com')
    console.log('Página cargada')
    let todasFrases = []

    let nextActive = true
    while (nextActive) {
        const datos = await page.evaluate(() => {
            const frases = document.querySelectorAll('.quote')
            return Array.from(frases).map(frase => {
                return {
                    texto: frase.querySelector('.text').innerText,
                    autor: frase.querySelector('.author').innerText,
                    tags: Array.from(frase.querySelectorAll('.tags .tag')).map(tag => tag.innerText)
                }
            })
        })
        todasFrases = [...todasFrases, ...datos]
        const botonSiguiente = await page.$('.next a')
        if (botonSiguiente) {
            const siguiente = await Promise.all([
                page.waitForNavigation(),
                botonSiguiente.click()
            ])
        }
        else {
            nextActive = false
        }
    }
    fs.writeFileSync('frases.json', JSON.stringify(todasFrases, null, 2))
    console.log(todasFrases)
    await browser.close()
}

scraper()