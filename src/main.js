            // arreglo para error de cors (no lo pude arreglar por acá)
            /*
            const express = require("../node_modules/express");
            const app = express();
            const cors = require('../node_modules/cors');
            app.use(cors()); 
            */

            // arreglo temporal para error local de open street maps
            'use strict';

            async function fetchImage(url, callback, headers, abort) {
                let _headers = {};
                if (headers) {
                    headers.forEach(h => {
                    _headers[h.header] = h.value;
                    });
                }
                const controller = new AbortController();
                const signal = controller.signal;
                if (abort) {
                    abort.subscribe(() => {
                    controller.abort();
                    });
                }
                const f = await fetch(url, {
                    method: "GET",
                    headers: _headers,
                    mode: "cors",
                    signal: signal
                });
                const blob = await f.blob();
                callback(blob);
            }

            L.TileLayerWithHeaders = L.TileLayer.extend({
                initialize: function (url, options, headers, abort) {
                    L.TileLayer.prototype.initialize.call(this, url, options);
                    this.headers = headers;
                    this.abort = abort;
                },
                createTile(coords, done) {
                    const url = this.getTileUrl(coords);
                    const img = document.createElement("img");
                    img.setAttribute("role", "presentation");

                    fetchImage(
                    url,
                    resp => {
                        const reader = new FileReader();
                        reader.onload = () => {
                        img.src = reader.result;
                        };
                        reader.readAsDataURL(resp);
                        done(null, img);
                    },
                    this.headers,
                    this.abort
                    );
                    return img;
                }
            });
            
            L.tileLayer = function (url, options, headers, abort) {
                return new L.TileLayerWithHeaders(url, options, headers, abort);
            };

            // mapa y fondo
            /*
            import {LeafletMap, TileLayer} from 'leaflet';
            const mapa = new LeafletMap('mapa').setView([0, 0], 1.5);
            */

            const mapa = L.map('mapa').setView([9.135230, -79.935290], 1.5);
            
            /*
            new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
	            "referrerPolicy": "no-referrer-when-downgrade",
                maxZoom: 19,
	            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            },
            [
                    { header: 'Authorization', value: 'JWT ' + MYAUTHTOKEN },
                    { header: 'content-type', value: 'text/plain'},
                    { header: 'X-Requested-With', value: 'my-local-app' }
                ],
                null
            ).addTo(mapa);
            */

            const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
	            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            },
            [
                { header: 'X-Requested-With', value: 'my-local-app' }
            ],
            null
            ).addTo(mapa);

            setTimeout(function () {
                window.dispatchEvent(new Event('resize'));
            }, 1000);

            // no se pudo
            /*
            new FullscreenControl({
                position: "topright",
                enterTitle: "entrar a pantalla completa",
                exitTitle: "salir de pantalla completa"
            }).addTo(mapa);
            */
           
            // acceso a la API
            const api_url = "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson";

            async function getData(inicio, fin) {

                mapa.eachLayer((layer) => {
                    layer.remove();
                })
                tiles.addTo(mapa);

                const respuesta = await fetch(api_url + inicio + fin);
                const data = await respuesta.json();
                console.log(data);

                for(let i = 0; i < data.features.length; i++) {
                    let r = data.features[i].properties.mag * 1.5;
                    let lat = data.features[i].geometry.coordinates[1];
                    let lng = data.features[i].geometry.coordinates[0];

                    const marcador = L.marker([0, 0]).addTo(mapa)

                    marcador.setLatLng([lat, lng]);
                    let fecha_ms = new Date(data.features[i].properties.time);
                    let fecha = fecha_ms.toUTCString();
                    marcador.bindTooltip("<h5>" + data.features[i].properties.place + "</h5><p>Magnitud: " + data.features[i].properties.mag + "</p><p>" + fecha + "</p>");
                }
            }

            document.getElementById("botón_mostrar").onclick = () => {
                let inicio = "&starttime=" + document.getElementById("fecha_inicio").value;
                let final = "&endtime=" + document.getElementById("fecha_final").value;
                getData(inicio, final);
            }