const $ = (id) => document.getElementById(id);
const btnSearch = $('btnSearch');
const btnGeo = $('btnGeo');
const search = $('search');
const weatherSection = $('weather');

async function fetchWeather(params){
  const qs = new URLSearchParams(params).toString();
  const resp = await fetch(`/api/weather?${qs}`);
  if (!resp.ok) {
    const e = await resp.json().catch(()=>({error:'Unknown error'}));
    alert(e.error || 'Could not fetch weather');
    return null;
  }
  return resp.json();
}

function showData(data){
  if (!data) return;
  weatherSection.classList.remove('hidden');
  const icon = data.weather?.[0]?.icon;
  $('icon').src = icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : '';
  $('mainTemp').textContent = Math.round(data.main.temp) + '°C';
  $('desc').textContent = data.weather?.[0]?.description || '';
  $('location').textContent = `${data.name}, ${data.sys?.country || ''}`;
  $('feels').textContent = Math.round(data.main.feels_like) + '°C';
  $('humidity').textContent = data.main.humidity + '%';
  $('wind').textContent = `${data.wind.speed} m/s`;
  $('updated').textContent = new Date(data.dt*1000).toLocaleString();
  $('sunrise').textContent = new Date(data.sys.sunrise*1000).toLocaleTimeString();
  $('sunset').textContent = new Date(data.sys.sunset*1000).toLocaleTimeString();

  const main = (data.weather?.[0]?.main || '').toLowerCase();
  document.querySelector('.card').classList.remove('clear','clouds','rain','snow');
  if (main.includes('clear')) document.querySelector('.card').classList.add('clear');
  else if (main.includes('cloud')) document.querySelector('.card').classList.add('clouds');
  else if (main.includes('rain')||main.includes('drizzle')||main.includes('thunderstorm')) document.querySelector('.card').classList.add('rain');
  else if (main.includes('snow')) document.querySelector('.card').classList.add('snow');
}

btnSearch.addEventListener('click', async ()=>{
  const q = search.value.trim();
  if (!q) return alert('Type a city or ZIP');
  const data = await fetchWeather({ q });
  showData(data);
});
search.addEventListener('keypress', (e)=>{ if (e.key==='Enter') btnSearch.click(); });

btnGeo.addEventListener('click', ()=>{
  if (!navigator.geolocation) return alert('Geolocation not supported');
  navigator.geolocation.getCurrentPosition(async (pos)=>{
    const { latitude:lat, longitude:lon } = pos.coords;
    const data = await fetchWeather({ lat, lon });
    showData(data);
  }, ()=> alert('Could not get location'));
});

// load default city
window.addEventListener('load', async ()=>{
  const data = await fetchWeather({ q: 'Pune' });
  showData(data);
});
