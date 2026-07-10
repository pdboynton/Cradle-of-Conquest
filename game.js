/**
 * Kingdoms of Kemet - Engine Architecture
 * Stage 4: Defensive City Walls & Sieging
 */

const UI_SVG = {
    food: `<svg class="ui-icon" viewBox="0 0 24 24"><path d="M12 2 Q16 8 12 16 Q8 8 12 2" fill="#D4AF37"/><path d="M12 16 L12 22" stroke="#D4AF37" stroke-width="2"/></svg>`,
    wood: `<svg class="ui-icon" viewBox="0 0 24 24"><rect x="3" y="10" width="18" height="6" rx="2" fill="#8B4513"/><line x1="6" y1="13" x2="18" y2="13" stroke="#5C3A21" stroke-width="2"/></svg>`,
    gold: `<svg class="ui-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#D4AF37" stroke-width="4"/><circle cx="12" cy="12" r="3" fill="#D4AF37"/></svg>`,
    culture: `<svg class="ui-icon" viewBox="0 0 24 24"><path d="M6 8h12l-2 12H8z" fill="#A0522D"/><path d="M9 2h6v6H9z" fill="#8B4513"/></svg>`
};

const CANVAS_SVG_ASSETS = {
    settler: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#D2B48C" d="M2 20h20L12 4z"/><path fill="#8B4513" d="M10 20v-6h4v6z"/></svg>`,
    scout: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#F5E6D3" d="M12 2L2 12l4 2 6-8 6 8 4-2z"/><circle cx="12" cy="10" r="2" fill="#D4AF37"/></svg>`,
    warrior: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="6" ry="10" fill="#8B4513"/><path fill="#D4AF37" d="M12 2l2 4h-4z"/><rect x="11" y="6" width="2" height="16" fill="#F5E6D3"/></svg>`,
    raider: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><polygon points="12,2 20,20 4,20" fill="#8B0000"/><circle cx="12" cy="14" r="3" fill="#000"/></svg>`,
    iron: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><polygon points="4,12 20,12 18,20 6,20" fill="#A0A0A0"/><rect x="8" y="20" width="8" height="3" fill="#606060"/></svg>`,
    ivory: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 20 Q12 20 20 4 Q16 12 4 16 Z" fill="#F5E6D3"/></svg>`,
    spices: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 14 A10 10 0 0 0 22 14 Z" fill="#8B4513"/><polygon points="12,4 18,14 6,14" fill="#C23B22"/></svg>`
};

const BIOMES = {
    SAHARA:    { name: 'Sahara Desert',     color: '#E5A93C', food: 0, wood: 0, gold: 2, moveCost: 2 },
    SAHEL:     { name: 'Sahel Grasslands',  color: '#D2B48C', food: 1, wood: 1, gold: 0, moveCost: 1 },
    CONGO:     { name: 'Congo Rainforest',  color: '#1E4620', food: 1, wood: 3, gold: 0, moveCost: 3 },
    SAVANNA:   { name: 'Savanna',           color: '#C2B647', food: 2, wood: 1, gold: 0, moveCost: 1 },
    NILE:      { name: 'Nile Valley',       color: '#2A752C', food: 4, wood: 0, gold: 1, moveCost: 1 },
    HIGHLANDS: { name: 'Rift Highlands',    color: '#704F31', food: 1, wood: 1, gold: 3, moveCost: 2 },
    OCEAN:     { name: 'Mangrove Coast',    color: '#1F4E5B', food: 2, wood: 0, gold: 1, moveCost: 99 }
};

const UNIT_TYPES = {
    SETTLER: { name: 'Settler', iconId: 'settler', maxMoves: 2, vision: 2, canSettle: true, hp: 5, maxHp: 5, attack: 0 },
    SCOUT:   { name: 'Scout',   iconId: 'scout',   maxMoves: 3, vision: 3, canSettle: false, hp: 8, maxHp: 8, attack: 2 },
    WARRIOR: { name: 'Warrior', iconId: 'warrior', maxMoves: 2, vision: 2, canSettle: false, hp: 15, maxHp: 15, attack: 5 },
    RAIDER:  { name: 'Nomadic Raider', iconId: 'raider', maxMoves: 2, vision: 2, canSettle: false, hp: 10, maxHp: 10, attack: 5 }
};

const SPECIAL_RESOURCES = [
    { id: 'iron', name: 'Iron', iconId: 'iron', spawnChance: 0.04, allowedBiomes: ['HIGHLANDS', 'SAHARA'] },
    { id: 'ivory', name: 'Ivory', iconId: 'ivory', spawnChance: 0.03, allowedBiomes: ['SAVANNA', 'SAHEL'] },
    { id: 'spices', name: 'Spices', iconId: 'spices', spawnChance: 0.03, allowedBiomes: ['CONGO', 'NILE'] }
];

const HEX_DIRECTIONS = [
    { q: +1, r:  0 }, { q: +1, r: -1 }, { q:  0, r: -1 },
    { q: -1, r:  0 }, { q: -1, r: +1 }, { q:  0, r: +1 }
];

class GameEngine {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.mapSize = 75; 
        this.hexRadius = 35;
        this.grid = new Map();
        
        this.units = [];
        this.enemies = []; 
        this.cities = []; 
        
        this.camera = { x: 0, y: 0, zoom: 1.0, isDragging: false, lastX: 0, lastY: 0 };
        this.selectedKingdom = null;
        this.activeUnitIndex = null;
        this.activeCity = null;
        this.turn = 1;
        
        this.resources = { food: 30, wood: 50, gold: 30, culture: 0 }; // Bumped starting resources slightly for testing walls
        this.technologies = { agriculture: false, bronzeWorking: false };
        
        this.loadAssets();
        this.initEvents();
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    loadAssets() {
        this.svgImages = {};
        for (let [key, svgString] of Object.entries(CANVAS_SVG_ASSETS)) {
            let img = new Image();
            img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
            this.svgImages[key] = img;
        }
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.render();
    }

    fractionalNoise(q, r, frequency) {
        let nx = q * frequency;
        let ny = r * frequency;
        return (Math.sin(nx) + Math.cos(ny) + Math.sin(nx * 2.3 + ny * 1.7) * 0.5) / 1.5;
    }

    generateWorld() {
        this.grid.clear();
        this.units = [];
        this.enemies = [];
        this.cities = [];
        
        for (let q = -this.mapSize; q <= this.mapSize; q++) {
            let r1 = Math.max(-this.mapSize, -q - this.mapSize);
            let r2 = Math.min(this.mapSize, -q + this.mapSize);
            
            for (let r = r1; r <= r2; r++) {
                let elevation = this.fractionalNoise(q, r, 0.15);
                let moisture = this.fractionalNoise(q + 50, r + 50, 0.2);
                let biomeKey = 'SAVANNA';

                if (elevation < -0.3) biomeKey = 'OCEAN';
                else if (elevation > 0.45) biomeKey = 'HIGHLANDS';
                else {
                    if (moisture < -0.25) biomeKey = 'SAHARA';
                    else if (moisture < 0.0) biomeKey = 'SAHEL';
                    else if (moisture > 0.35) biomeKey = 'CONGO';
                }

                let riverSpine = q + (r * 0.4);
                if (biomeKey !== 'OCEAN' && biomeKey !== 'HIGHLANDS' && Math.abs(riverSpine) < 1.2) {
                    biomeKey = 'NILE';
                }

                let biome = BIOMES[biomeKey];
                
                let specialNode = null;
                SPECIAL_RESOURCES.forEach(res => {
                    if (res.allowedBiomes.includes(biomeKey) && Math.random() < res.spawnChance) specialNode = res;
                });

                this.grid.set(`${q},${r}`, { q, r, biome, explored: false, visible: false, ownedBy: null, specialNode });
            }
        }
        
        this.spawnInitialUnits();
        
        let startPixel = this.hexToPixel(0, 0);
        this.camera.x = (this.canvas.width / 2) - startPixel.x;
        this.camera.y = (this.canvas.height / 2) - startPixel.y;
        
        this.updateVisibility();
        this.updateTopDashboard();
        this.render();
    }

    spawnInitialUnits() {
        let startQ = 0, startR = 0;
        let startHex = this.grid.get(`0,0`);
        if (!startHex || startHex.biome === BIOMES.OCEAN) {
            for (let [key, hex] of this.grid) {
                if (hex.biome !== BIOMES.OCEAN) { startQ = hex.q; startR = hex.r; break; }
            }
        }
        this.units.push({ ...UNIT_TYPES.SETTLER, q: startQ, r: startR, movesLeft: UNIT_TYPES.SETTLER.maxMoves });
        this.units.push({ ...UNIT_TYPES.WARRIOR, q: startQ + 1, r: startR, movesLeft: UNIT_TYPES.WARRIOR.maxMoves });

        this.spawnRaiders(5);
    }

    spawnRaiders(count) {
        let spawned = 0;
        for (let [key, hex] of this.grid) {
            if (spawned >= count) break;
            if (hex.biome !== BIOMES.OCEAN && !hex.visible && Math.random() < 0.01) {
                this.enemies.push({ ...UNIT_TYPES.RAIDER, q: hex.q, r: hex.r, movesLeft: UNIT_TYPES.RAIDER.maxMoves });
                spawned++;
            }
        }
    }

    processEnemyAI() {
        this.enemies.forEach(enemy => {
            enemy.movesLeft = enemy.maxMoves;
            let closestTarget = null;
            let minDistance = 999;
            let isTargetCity = false;

            // Find closest player unit
            this.units.forEach(unit => {
                let dist = this.hexDistance(enemy.q, enemy.r, unit.q, unit.r);
                if (dist < minDistance) { minDistance = dist; closestTarget = unit; isTargetCity = false; }
            });

            // Find closest player city (Cities take priority if equal distance)
            this.cities.forEach(city => {
                let dist = this.hexDistance(enemy.q, enemy.r, city.q, city.r);
                if (dist <= minDistance) { minDistance = dist; closestTarget = city; isTargetCity = true; }
            });

            // Path towards target
            if (closestTarget && minDistance <= 5 && minDistance > 1) {
                let moved = false;
                HEX_DIRECTIONS.forEach(dir => {
                    if (moved) return;
                    let nQ = enemy.q + dir.q;
                    let nR = enemy.r + dir.r;
                    let newDist = this.hexDistance(nQ, nR, closestTarget.q, closestTarget.r);
                    let targetHex = this.grid.get(`${nQ},${nR}`);
                    
                    if (newDist < minDistance && targetHex && targetHex.biome !== BIOMES.OCEAN) {
                        if (!this.units.some(u => u.q === nQ && u.r === nR) && 
                            !this.enemies.some(e => e.q === nQ && e.r === nR) &&
                            !this.cities.some(c => c.q === nQ && c.r === nR)) {
                            enemy.q = nQ;
                            enemy.r = nR;
                            moved = true;
                        }
                    }
                });
            } 
            // Attack Target
            else if (closestTarget && minDistance === 1) {
                closestTarget.hp -= enemy.attack;
                
                // City Wall Recoil Mechanics
                if (isTargetCity && closestTarget.hasWalls) {
                    enemy.hp -= 3; // Walls deal archer recoil damage
                }
            }
        });

        // Cleanup Dead Entities
        this.units = this.units.filter(u => u.hp > 0);
        this.enemies = this.enemies.filter(e => e.hp > 0);
        
        if(this.activeUnitIndex !== null && !this.units[this.activeUnitIndex]) {
            this.activeUnitIndex = null;
            document.getElementById('ui-actions').classList.add('hidden');
        }

        // Clean up Destroyed Cities
        this.cities = this.cities.filter(city => {
            if (city.hp <= 0) {
                // Free the territory back to nature
                city.territory.forEach(coordKey => {
                    let hex = this.grid.get(coordKey);
                    if (hex) hex.ownedBy = null;
                });
                if (this.activeCity === city) {
                    this.activeCity = null;
                    document.getElementById('ui-city-panel').classList.add('hidden');
                }
                return false;
            }
            return true;
        });

        if (this.turn % 5 === 0) this.spawnRaiders(3);
    }

    foundCity() {
        if (this.activeUnitIndex === null) return;
        let unit = this.units[this.activeUnitIndex];
        if (!unit.canSettle || unit.movesLeft <= 0) return;

        let targetHex = this.grid.get(`${unit.q},${unit.r}`);
        if (!targetHex || targetHex.biome === BIOMES.OCEAN || targetHex.ownedBy !== null) return;

        let cityName = this.selectedKingdom ? this.selectedKingdom.toUpperCase() + " CAPITAL" : "MUD-BRICK CITADEL";
        
        // City now has HP and Wall properties
        let newCity = { 
            name: cityName, q: unit.q, r: unit.r, 
            territory: [], population: 1, 
            hp: 50, maxHp: 50, hasWalls: false 
        };

        targetHex.ownedBy = cityName;
        newCity.territory.push(`${unit.q},${unit.r}`);

        HEX_DIRECTIONS.forEach(dir => {
            let nQ = unit.q + dir.q;
            let nR = unit.r + dir.r;
            let neighborHex = this.grid.get(`${nQ},${nR}`);
            if (neighborHex && neighborHex.biome !== BIOMES.OCEAN) {
                neighborHex.ownedBy = cityName;
                newCity.territory.push(`${nQ},${nR}`);
            }
        });

        this.cities.push(newCity);
        this.units.splice(this.activeUnitIndex, 1);
        this.activeUnitIndex = null;

        document.getElementById('ui-actions').classList.add('hidden');
        this.updateVisibility();
        this.render();
    }

    processTurnEconomy() {
        this.cities.forEach(city => {
            city.territory.forEach(coordKey => {
                let hex = this.grid.get(coordKey);
                if (hex) {
                    this.resources.food += hex.biome.food;
                    this.resources.wood += hex.biome.wood;
                    this.resources.gold += hex.biome.gold;
                }
            });
            this.resources.culture += 1; 
        });
        this.updateTopDashboard();
    }

    updateTopDashboard() {
        document.getElementById('res-food').innerText = this.resources.food;
        document.getElementById('res-wood').innerText = this.resources.wood;
        document.getElementById('res-gold').innerText = this.resources.gold;
        document.getElementById('res-culture').innerText = this.resources.culture;
        document.getElementById('tech-culture-display').innerText = this.resources.culture;
    }

    hexDistance(q1, r1, q2, r2) {
        let s1 = -q1 - r1;
        let s2 = -q2 - r2;
        return Math.max(Math.abs(q1 - q2), Math.abs(r1 - r2), Math.abs(s1 - s2));
    }

    updateVisibility() {
        for (let [key, hex] of this.grid) hex.visible = false;
        
        const revealRadius = (centerQ, centerR, radius) => {
            for (let dq = -radius; dq <= radius; dq++) {
                for (let dr = Math.max(-radius, -dq - radius); dr <= Math.min(radius, -dq + radius); dr++) {
                    let hex = this.grid.get(`${centerQ + dq},${centerR + dr}`);
                    if (hex) { hex.explored = true; hex.visible = true; }
                }
            }
        };

        this.units.forEach(unit => revealRadius(unit.q, unit.r, unit.vision));
        this.cities.forEach(city => revealRadius(city.q, city.r, city.hasWalls ? 3 : 2)); // Walls boost vision
    }

    hexToPixel(q, r) {
        let x = this.hexRadius * (Math.sqrt(3) * q + Math.sqrt(3)/2 * r);
        let y = this.hexRadius * (3/2 * r);
        return { x, y };
    }

    pixelToHex(x, y) {
        let cx = (x - this.camera.x) / this.camera.zoom;
        let cy = (y - this.camera.y) / this.camera.zoom;
        let q = (Math.sqrt(3)/3 * cx - 1/3 * cy) / this.hexRadius;
        let r = (2/3 * cy) / this.hexRadius;
        
        let rq = Math.round(q); let rr = Math.round(r); let rs = Math.round(-q - r);
        let q_diff = Math.abs(rq - q); let r_diff = Math.abs(rr - r); let s_diff = Math.abs(rs - (-q - r));
        if (q_diff > r_diff && q_diff > s_diff) rq = -rr - rs;
        else if (r_diff > s_diff) rr = -rq - rs;
        return { q: rq, r: rr };
    }

    drawHexagon(ctx, hex, x, y, radius) {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            let angle = (Math.PI / 180) * (60 * i + 30);
            ctx.lineTo(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
        }
        ctx.closePath();
        
        if (!hex.explored) {
            ctx.fillStyle = '#0f0a05'; ctx.fill();
        } else {
            ctx.fillStyle = hex.biome.color; ctx.fill();
            if (!hex.visible) { ctx.fillStyle = 'rgba(15, 10, 5, 0.55)'; ctx.fill(); }
            
            if (hex.specialNode && hex.visible) {
                let img = this.svgImages[hex.specialNode.iconId];
                if (img) ctx.drawImage(img, x - radius*0.45, y - radius*0.45, radius*0.9, radius*0.9);
            }
            if (hex.ownedBy && hex.visible) {
                ctx.strokeStyle = '#D4AF37'; ctx.lineWidth = 3; ctx.stroke();
            }
        }
        
        if (!hex.ownedBy || !hex.visible) {
            ctx.strokeStyle = "rgba(28, 18, 12, 0.25)"; ctx.lineWidth = 1; ctx.stroke();
        }
    }

    // UPDATED: Draw City Center with Defenses
    drawCityCenter(ctx, x, y, city) {
        // Base City Art
        ctx.fillStyle = '#8B4513'; ctx.fillRect(x - 12, y - 12, 24, 24);
        ctx.beginPath(); ctx.moveTo(x - 15, y - 12); ctx.lineTo(x, y - 25); ctx.lineTo(x + 15, y - 12); ctx.closePath();
        ctx.fillStyle = '#D4AF37'; ctx.fill();

        // Draw Walls if built
        if (city.hasWalls) {
            ctx.strokeStyle = '#A0A0A0';
            ctx.lineWidth = 4;
            ctx.strokeRect(x - 18, y - 16, 36, 32);
        }

        // Draw Health Bar if damaged
        if (city.hp < city.maxHp) {
            let barWidth = this.hexRadius * 1.2;
            let hpPct = Math.max(0, city.hp / city.maxHp);
            ctx.fillStyle = '#000'; ctx.fillRect(x - barWidth/2, y - 35, barWidth, 6);
            ctx.fillStyle = '#44ff44'; ctx.fillRect(x - barWidth/2, y - 35, barWidth * hpPct, 6);
        }
    }

    drawUnit(ctx, unit, x, y, isSelected, isEnemy = false) {
        ctx.beginPath();
        ctx.arc(x, y, this.hexRadius * 0.7, 0, Math.PI * 2);
        ctx.fillStyle = isEnemy ? '#4A0E0E' : (isSelected ? '#D4AF37' : '#A0522D');
        ctx.fill();
        ctx.strokeStyle = isEnemy ? '#ff4444' : '#2E1A0C';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        let img = this.svgImages[unit.iconId];
        if(img) ctx.drawImage(img, x - this.hexRadius/2, y - this.hexRadius/2, this.hexRadius, this.hexRadius);

        if (unit.hp < unit.maxHp) {
            let barWidth = this.hexRadius;
            let hpPct = Math.max(0, unit.hp / unit.maxHp);
            ctx.fillStyle = '#000';
            ctx.fillRect(x - barWidth/2, y - this.hexRadius, barWidth, 6);
            ctx.fillStyle = isEnemy ? '#ff4444' : '#44ff44';
            ctx.fillRect(x - barWidth/2, y - this.hexRadius, barWidth * hpPct, 6);
        }
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.save();
        this.ctx.translate(this.camera.x, this.camera.y);
        this.ctx.scale(this.camera.zoom, this.camera.zoom);

        let viewLeft = -this.camera.x / this.camera.zoom;
        let viewRight = viewLeft + (this.canvas.width / this.camera.zoom);
        let viewTop = -this.camera.y / this.camera.zoom;
        let viewBottom = viewTop + (this.canvas.height / this.camera.zoom);
        let pad = this.hexRadius * 2;

        for (let [key, hex] of this.grid) {
            let pixel = this.hexToPixel(hex.q, hex.r);
            if (pixel.x < viewLeft - pad || pixel.x > viewRight + pad || pixel.y < viewTop - pad || pixel.y > viewBottom + pad) continue;
            this.drawHexagon(this.ctx, hex, pixel.x, pixel.y, this.hexRadius);
        }

        // Pass full city object to draw function
        this.cities.forEach(city => {
            let hex = this.grid.get(`${city.q},${city.r}`);
            if (hex && hex.visible) this.drawCityCenter(this.ctx, this.hexToPixel(city.q, city.r).x, this.hexToPixel(city.q, city.r).y, city);
        });

        this.enemies.forEach(enemy => {
            let hex = this.grid.get(`${enemy.q},${enemy.r}`);
            if (hex && hex.visible) this.drawUnit(this.ctx, enemy, this.hexToPixel(enemy.q, enemy.r).x, this.hexToPixel(enemy.q, enemy.r).y, false, true);
        });

        this.units.forEach((unit, index) => {
            let hex = this.grid.get(`${unit.q},${unit.r}`);
            if (hex && hex.visible) this.drawUnit(this.ctx, unit, this.hexToPixel(unit.q, unit.r).x, this.hexToPixel(unit.q, unit.r).y, this.activeUnitIndex === index, false);
        });

        this.ctx.restore();
    }

    handleHexClick(targetQ, targetR) {
        let clickedHex = this.grid.get(`${targetQ},${targetR}`);
        if (!clickedHex) return;

        document.getElementById('ui-actions').classList.add('hidden');
        document.getElementById('ui-city-panel').classList.add('hidden');
        this.activeCity = null;

        let unitIndexOnTile = this.units.findIndex(u => u.q === targetQ && u.r === targetR);
        let enemyIndexOnTile = this.enemies.findIndex(e => e.q === targetQ && e.r === targetR);
        let cityOnTile = this.cities.find(c => c.q === targetQ && c.r === targetR);

        // Selection Logic
        if (unitIndexOnTile !== -1) {
            this.activeUnitIndex = unitIndexOnTile;
            this.updateUnitUI(this.units[this.activeUnitIndex]);
        } else if (cityOnTile) {
            this.activeUnitIndex = null;
            this.activeCity = cityOnTile;
            this.updateCityUI(cityOnTile);
        } else if (this.activeUnitIndex !== null) {
            let activeUnit = this.units[this.activeUnitIndex];
            let dist = this.hexDistance(activeUnit.q, activeUnit.r, targetQ, targetR);
            
            if (dist === 1 && activeUnit.movesLeft > 0) {
                if (enemyIndexOnTile !== -1 && activeUnit.attack > 0) {
                    let targetEnemy = this.enemies[enemyIndexOnTile];
                    targetEnemy.hp -= activeUnit.attack;
                    activeUnit.movesLeft = 0; 
                    
                    if (targetEnemy.hp <= 0) {
                        this.enemies.splice(enemyIndexOnTile, 1);
                        this.resources.gold += 10; 
                        this.updateTopDashboard();
                    }
                } else if (clickedHex.biome.moveCost < 99 && enemyIndexOnTile === -1 && activeUnit.movesLeft >= clickedHex.biome.moveCost) {
                    activeUnit.q = targetQ;
                    activeUnit.r = targetR;
                    activeUnit.movesLeft -= clickedHex.biome.moveCost;
                }
                
                this.updateVisibility();
                this.updateUnitUI(activeUnit);
            } else {
                this.activeUnitIndex = null;
            }
        }

        if (clickedHex.explored) this.updateInspector(clickedHex);
        this.render();
    }

    // UPDATED: City UI now handles construction
    updateCityUI(city) { 
        const cityPanel = document.getElementById('ui-city-panel');
        cityPanel.classList.remove('hidden');
        document.getElementById('city-name').innerText = city.name;
        document.getElementById('city-pop').innerText = city.population;
        document.getElementById('city-hp').innerText = city.hp;
        document.getElementById('city-max-hp').innerText = city.maxHp;

        const wallBtn = document.getElementById('btn-build-walls');
        if (city.hasWalls) {
            wallBtn.classList.add('hidden'); // Hide if already built
        } else {
            wallBtn.classList.remove('hidden');
            
            // Check if player has enough resources
            let canAfford = (this.resources.wood >= 20 && this.resources.gold >= 10);
            wallBtn.disabled = !canAfford;
            wallBtn.style.opacity = canAfford ? '1' : '0.5';
            wallBtn.style.cursor = canAfford ? 'pointer' : 'not-allowed';
        }
    }

    updateUnitUI(unit) {
        const actionPanel = document.getElementById('ui-actions');
        actionPanel.classList.remove('hidden');
        document.getElementById('action-unit-name').innerText = unit.name;
        document.getElementById('action-hp').innerText = unit.hp;
        document.getElementById('action-max-hp').innerText = unit.maxHp;
        document.getElementById('action-moves').innerText = unit.movesLeft;
        document.getElementById('action-max-moves').innerText = unit.maxMoves;
        
        const settleBtn = document.getElementById('btn-action-settle');
        let currentHex = this.grid.get(`${unit.q},${unit.r}`);
        if (unit.canSettle && unit.movesLeft > 0 && currentHex && currentHex.ownedBy === null) {
            settleBtn.classList.remove('hidden');
        } else {
            settleBtn.classList.add('hidden');
        }
    }

    initEvents() {
        const startDrag = (e) => { this.camera.isDragging = true; this.camera.lastX = e.clientX || e.touches[0].clientX; this.camera.lastY = e.clientY || e.touches[0].clientY; };
        const doDrag = (e) => {
            if (!this.camera.isDragging) return;
            let cx = e.clientX || (e.touches && e.touches[0].clientX); let cy = e.clientY || (e.touches && e.touches[0].clientY);
            if (!cx || !cy) return;
            this.camera.x += (cx - this.camera.lastX); this.camera.y += (cy - this.camera.lastY);
            this.camera.lastX = cx; this.camera.lastY = cy; this.render();
        };
        const stopDrag = () => { setTimeout(() => { this.camera.isDragging = false; }, 50); };

        this.canvas.addEventListener('mousedown', startDrag); this.canvas.addEventListener('mousemove', doDrag); window.addEventListener('mouseup', stopDrag);
        
        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            this.camera.zoom *= (e.deltaY > 0) ? (1/1.1) : 1.1;
            this.camera.zoom = Math.max(0.2, Math.min(this.camera.zoom, 3.0));
            this.render();
        }, { passive: false });

        this.canvas.addEventListener('click', (e) => {
            if (this.camera.isDragging) return;
            let rect = this.canvas.getBoundingClientRect();
            let targetHex = this.pixelToHex(e.clientX - rect.left, e.clientY - rect.top);
            this.handleHexClick(targetHex.q, targetHex.r);
        });

        document.getElementById('btn-action-settle').addEventListener('click', () => { this.foundCity(); });

        // Wall Construction Event Listener
        document.getElementById('btn-build-walls').addEventListener('click', () => {
            if (this.activeCity && !this.activeCity.hasWalls && this.resources.wood >= 20 && this.resources.gold >= 10) {
                this.resources.wood -= 20;
                this.resources.gold -= 10;
                
                this.activeCity.hasWalls = true;
                this.activeCity.maxHp += 50;
                this.activeCity.hp += 50;
                
                this.updateTopDashboard();
                this.updateCityUI(this.activeCity); // refresh UI
                this.updateVisibility(); // Walls boost vision
                this.render(); // draw the new wall visually
            }
        });

        document.getElementById('btn-start-game').addEventListener('click', () => {
            document.getElementById('start-menu').classList.add('hidden');
            document.getElementById('ui-top-bar').classList.remove('hidden');
            this.generateWorld();
        });

        document.getElementById('btn-end-turn').addEventListener('click', () => {
            this.turn++;
            this.processTurnEconomy(); 
            this.processEnemyAI(); 
            
            this.units.forEach(unit => unit.movesLeft = unit.maxMoves);
            if (this.activeUnitIndex !== null) this.updateUnitUI(this.units[this.activeUnitIndex]);
            if (this.activeCity !== null) this.updateCityUI(this.activeCity); // Update city in case AI attacked it
            
            this.updateVisibility();
            this.render();
        });
    }
    
    updateInspector(hex) { /* Ensure you keep your previous hex inspector code here if you were using it */ }
}

window.addEventListener('DOMContentLoaded', () => {
    window.AppEngine = new GameEngine();
});