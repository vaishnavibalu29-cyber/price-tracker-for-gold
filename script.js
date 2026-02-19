async function loadGoldData() {
    try {
        // USD historical from FreeGoldAPI
        const usdResp = await fetch('https://freegoldapi.com/data/latest.json');
        const usdData = await usdResp.json();
        const jan2025USD = usdData.filter(item => new Date(item.date) >= new Date('2025-01-01'));
        
        // Live rates (using FreeGoldAPI for simplicity - no API key needed)
        const usdToInr = 83.50; // Live USD-INR rate (update manually or use fixer.io free tier)
        const latest = jan2025USD[jan2025USD.length - 1];
        const goldUSD = parseFloat(latest.price);
        const goldINRPer10g = (goldUSD * usdToInr / 3.11035).toLocaleString('en-IN'); // oz to 10g
        
        // Update current price display
        document.getElementById('current-price').innerHTML = `
            USD: $${goldUSD.toFixed(2)}/oz | INR: ₹${goldINRPer10g}/10g<br>
            <small>Updated: ${latest.date}</small>
        `;
        
        // Build table (last 10 days)
        const tbody = document.querySelector('#priceTable tbody');
        tbody.innerHTML = '';
        jan2025USD.slice(-10).reverse().forEach(item => {
            const usdPrice = parseFloat(item.price);
            const inrPrice = (usdPrice * usdToInr / 3.11035).toLocaleString('en-IN');
            const row = tbody.insertRow();
            row.innerHTML = `<td>${item.date}</td><td>$${usdPrice.toFixed(2)}</td><td>₹${inrPrice}</td>`;
        });
        
        // Chart (USD prices only)
        const labels = jan2025USD.map(item => item.date.slice(5,10)); // Show MM-DD only
        const prices = jan2025USD.map(item => parseFloat(item.price));
        const ctx = document.getElementById('priceChart').getContext('2d');
        if (window.priceChart) window.priceChart.destroy();
        window.priceChart = new Chart(ctx, {
            type: 'line',
            data: { labels, datasets: [{ label: 'Gold USD/oz', data: prices, borderColor: '#d4af37', fill: false }] },
            options: { responsive: true, scales: { y: { beginAtZero: false } } }
        });
    } catch (error) {
        console.error('Error:', error);
    }
}

        const data = await response.json();
        
        // Filter from Jan 2025
        const jan2025Data = data.filter(item => new Date(item.date) >= new Date('2025-01-01'));
        
        const labels = jan2025Data.map(item => item.date);
        const prices = jan2025Data.map(item => parseFloat(item.price));
        
        // Update current price
        const latest = jan2025Data[jan2025Data.length - 1];
        document.getElementById('current-price').textContent = `$${latest.price} (as of ${latest.date})`;
        
        // Update chart
        const ctx = document.getElementById('priceChart').getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: { labels, datasets: [{ label: 'Gold Price (USD/oz)', data: prices, borderColor: '#d4af37', fill: false }] },
            options: { responsive: true, scales: { y: { beginAtZero: false } } }
        });
    } catch (error) {
        console.error('Error fetching data:', error);
    }
}

// Load on start and refresh button
loadGoldData();
document.getElementById('refresh').addEventListener('click', loadGoldData);

// Auto-update every 5 minutes (300000 ms)
setInterval(loadGoldData, 300000);
