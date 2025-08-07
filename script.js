const graph = {
  A: { B: 5, C: 10 },
  B: { A: 5, C: 3, D: 7 },
  C: { A: 10, B: 3, D: 1, E: 6 },
  D: { B: 7, C: 1, E: 2 },
  E: { C: 6, D: 2 }
};

const stations = Object.keys(graph);

const realTimeDelays = {
  A: { B: 2, C: 0 },
  B: { A: 2, C: 1, D: 0 },
  C: { A: 0, B: 1, D: 3, E: 0 },
  D: { B: 0, C: 3, E: 2 },
  E: { C: 0, D: 2 }
};

const trafficCongestion = {
  A: { B: 1, C: 3 },
  B: { A: 1, C: 2, D: 4 },
  C: { A: 3, B: 2, D: 1, E: 0 },
  D: { B: 4, C: 1, E: 2 },
  E: { C: 0, D: 2 }
};

const platformAvailability = {
  A: 1,
  B: 2,
  C: 1,
  D: 3,
  E: 2
};

document.addEventListener("DOMContentLoaded", function () {
    console.log("Page loaded");
    console.log("Stations:", stations);

    const source = document.getElementById('source');
    const destination = document.getElementById('destination');

  stations.forEach(station => {
    source.innerHTML += `<option value="${station}">${station}</option>`;
    destination.innerHTML += `<option value="${station}">${station}</option>`;
  });

  displayWeather();
});

function displayWeather() {
    const weatherE1 = document.getElementById("weather");
    const conditions = ["☀️ Sunny", "🌧️ Rainy", "🌫️ Foggy", "🌤️ Clear"];

    const sourceValue = document.getElementById("source").value;
    const destinationValue = document.getElementById("destination").value;

    if (!sourceValue || !destinationValue) {
        weatherE1.innerText = "please select both source and destination to show weather.";
        return;
    }

    const sourceWeather = conditions[sourceValue.charCodeAt(0) % conditions.length];
    const destWeather = conditions[destinationValue.charCodeAt(0) % conditions.length];

    weatherE1.innerText = `Weather at ${sourceValue}: ${sourceWeather} | at ${destinationValue}: ${destWeather}`;
}

function dijkstra(start, end) {
  const distances = {};
  const prev = {};
  const queue = new Set(stations);

  stations.forEach(station => {
    distances[station] = Infinity;
    prev[station] = null;
  });

  distances[start] = 0;

  while (queue.size > 0) {
    let current = [...queue].reduce((a, b) =>
      distances[a] < distances[b] ? a : b
    );
    queue.delete(current);

    if (current === end) break;

    for (let neighbor in graph[current]) {
      const baseDist = graph[current][neighbor];
      const delay = realTimeDelays[current]?.[neighbor] || 0;
      const traffic = trafficCongestion[current]?.[neighbor] || 0;
      const platform = platformAvailability[neighbor] || 0;

      const totalCost = baseDist + delay + traffic + platform;

      let alt = distances[current] + totalCost;
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        prev[neighbor] = current;
      }
    }
  }

  const path = [];
  for (let at = end; at; at = prev[at]) {
    path.push(at);
  }

  return path.reverse();
}

function findRoute() {
  const source = document.getElementById('source').value;
  const destination = document.getElementById('destination').value;
  const output = document.getElementById('output');

  if (source === destination) {
    output.innerText = "Source and destination must be different.";
    return;
  }

  const path = dijkstra(source, destination);

  if (path.length === 0 || path[0] !== source) {
    output.innerText = "No route found!";
    return;
  }

  let baseDistance = 0, delay = 0, traffic = 0, platform = 0;

  for (let i = 0; i < path.length - 1; i++) {
    const from = path[i];
    const to = path[i + 1];

    baseDistance += graph[from][to] || 0;
    delay += realTimeDelays[from]?.[to] || 0;
    traffic += trafficCongestion[from]?.[to] || 0;
    platform += platformAvailability[to] || 0;
  }

  const totalTime = baseDistance + delay + traffic + platform;

  output.innerHTML = `
    🛤️ Route: ${path.join(" ➡️ ")}<br>
    📏 Base Distance: ${baseDistance} minutes<br>
    ⏱️ Real-Time Delay: +${delay} mintues<br>
    🚦 Traffic Congestion: +${traffic} minutes<br>
    🛤️ Platform Waiting: +${platform} minutes<br>
    ⌛ Total Travel Time: ${totalTime} minutes<br>
    ⚠️ Status: ${delay + traffic + platform > 0 ? "Delayed" : "On Time"}
  `;
}