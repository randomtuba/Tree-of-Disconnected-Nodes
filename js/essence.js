addLayer("e", {
    // general stuff
    name: "essence",
    symbol: "E",
    position: 2, // horizontal position
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
        timer: 30,
        equippedArtifacts: {sculpture: {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)}, pillar: {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)}},
        remnants: new Decimal(0),
        canEquip: true,
        selected: "none",
        filterPercent: 0,
    }},
    color: "#ff4848",
    requires: new Decimal(1e39),
    resource: "essence",
    baseResource: "knights", // resource required to unlock
    baseAmount() {return player.k.points},
    type: "none",
    row: 2, // 0 is first row
    layerShown(){return hasMilestone("k",4)},

    // calculations
    gainMult() {
        mult = new Decimal(1)
        const sculpture = player.e.equippedArtifacts.sculpture
        if (Artifact.hasEffect(sculpture, 0)) mult = mult.mul(Artifact.getEffect(sculpture, 0))
        if (Artifact.hasEffect(sculpture, 1)) mult = mult.mul(Artifact.getEffect(sculpture, 1))
        if (Artifact.hasEffect(sculpture, 2)) mult = mult.mul(Artifact.getEffect(sculpture, 2))
        if (Artifact.hasEffect(sculpture, 3)) mult = mult.mul(Artifact.getEffect(sculpture, 3))
        if (Artifact.hasEffect(sculpture, 4)) mult = mult.mul(Artifact.getEffect(sculpture, 4))
        if (Artifact.hasEffect(sculpture, 5)) mult = mult.mul(Artifact.getEffect(sculpture, 5))
        if (Artifact.hasEffect(sculpture, 6)) mult = mult.mul(Artifact.getEffect(sculpture, 6))
        mult = mult.mul(layers.tr.buyables[33].effect2())
        return mult
    },
    gainExp() {
        exp = new Decimal(1)
        return exp
    },
    generation() {
        return this.gainMult().pow(this.gainExp())
    },
    artifactGrid() {
        return [101,102,103,104,105,106,201,202,203,204,205,206,301,302,303,304,305,306,401,402,403,404,405,406,501,502,503,504,505,506,601,602,603,604,605,606]
    },
    essenceEffect() {
        return player.e.points.pow(0.25).add(1)
    },
    automate() {
        
    },
    update(diff) {
        if (!player[this.layer].unlocked && player.k.points.gte(1e66)) player[this.layer].unlocked = true
        if (player[this.layer].unlocked) {
            player[this.layer].points = player[this.layer].points.add(this.generation().mul(diff))
            if (player.e.timer > 0) player.e.timer -= diff
            if (player.e.timer <= 0 && Object.values(player.e.grid).includes(0)) {
                player.e.timer = buyableEffect("e", 12)
                for (const i of layers.e.artifactGrid()) {
                    if (player.e.grid[i] == 0) {
                        player.e.grid[i] = new Artifact()
                        break
                    }
                }
            }
            for (const i of layers.e.artifactGrid()) {
                if (player.e.grid[i].rarity < player.e.filterPercent) {
                    player.e.remnants = player.e.remnants.add(Artifact.getRemnants(player.e.grid[i].rarity))
                    player.e.grid[i] = 0
                }
            }
        }
    },

    // UI elements
    tabFormat: [
        "milestones",
        "main-display",
        ["display-text", () => `Your essence is multiplying crystal generation by <h2 style="color: #ff4848; text-shadow: 0px 0px 10px #ff4848">${format(layers.e.essenceEffect())}</h2>x.`],
        "blank",
        ["display-text", () => `You are getting ${format(layers.e.generation())} essence per second.`],
        "blank",
        "buyables",
        "blank",
        ["display-text", () => `Time remaining: ${format(player.e.timer)}s`],
        ["display-text", () => `When the timer ends, a randomly generated artifact will appear in your inventory.<br><br>`],
        ["row",
            [
                ["column",
                    [
                        ["display-text", () => `Equipped Sculpture`],
                        ["clickable", 11],
                    ],
                ],
                "blank","blank","blank",
                "blank","blank","blank",
                "blank","blank","blank",
                "blank","blank","blank",
                ["column",
                    [
                        ["display-text", () => `Equipped Pillar`],
                        ["clickable", 12],
                    ],
                ],
            ]
        ],
        () => player.e.selected != "none" ? "blank" : '',
        () => player.e.selected != "none" ? ["display-text", Artifact.displayEffects(player.e.equippedArtifacts[player.e.selected]).reduce((acc, cur) => acc + cur + "<br>", "") + `<span style="font-size:10px">Recycle Value: ${formatWhole(Artifact.getRemnants(player.e.equippedArtifacts[player.e.selected].rarity))} remnants</span>`] : '',
        () => player.e.selected != "none" ? "blank" : '',
        () => player.e.selected != "none" ? ["clickables", [2]] : '',
        "blank",
        () => player.e.selected != "none" ? ["display-text", `You have spent ${formatWhole(player.e.equippedArtifacts[player.e.selected].remnants)} / ${formatWhole(player.e.remnants)} remnants.`] : ["display-text", `You have ${formatWhole(player.e.remnants)} remnants.`],
        "blank",
        "grid",
        "blank",
        ["row",
            [
                ["clickable", 13],
                "blank",
                ["clickable", 14],
                () => hasMilestone("e", 0) ? "blank" : '',
                ["clickable", 15],
            ]
        ],
    ],
    buyables: {
        11: {
            title: "<h3>Deep Excavation</h3>",
            cost(x) { return new Decimal(100).mul(Decimal.pow(100, x)).mul(Decimal.pow(1.1, x.pow(2))) },
            display() { return `<span style="font-size:12px;">Increase the rarity variation multiplier.<br>Times Bought: ${formatWhole(getBuyableAmount(this.layer, this.id))}/33<br>Cost: ${format(this.cost())} essence<br>Effect: Rarity variation multiplier is ${format(this.effect())}</span>` },
            canAfford() { return player[this.layer].points.gte(this.cost()) },
            purchaseLimit: 33,
            buy() {
                player[this.layer].points = player[this.layer].points.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            effect() {return getBuyableAmount(this.layer, this.id).mul(300).add(100).sqrt().add(getBuyableAmount(this.layer, this.id).gt(20) ? getBuyableAmount(this.layer, this.id).sub(20).mul(5) : 0).toNumber()},
        },
        12: {
            title: "<h3>Frequent Raiding</h3>",
            cost(x) { return new Decimal(1000).mul(Decimal.pow(25, x)).mul(Decimal.pow(1.05, x.pow(2))) },
            display() { return `<span style="font-size:12px;">Divide the cooldown for artifact generation by /1.25.<br>Times Bought: ${formatWhole(getBuyableAmount(this.layer, this.id))}/12<br>Cost: ${format(this.cost())} essence<br>Effect: Cooldown is ${format(this.effect())}s</span>` },
            canAfford() { return player[this.layer].points.gte(this.cost()) },
            purchaseLimit: 12,
            buy() {
                player[this.layer].points = player[this.layer].points.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            effect() {return Decimal.div(30, Decimal.pow(1.25, getBuyableAmount(this.layer, this.id))).toNumber()},
        },
        13: {
            title: "<h3>Fragment Salvage</h3>",
            cost(x) { return new Decimal(10000).mul(Decimal.pow(20, x)) },
            display() { return `<span style="font-size:12px;">Increase remnant gain by +10%, additive.<br>Times Bought: ${formatWhole(getBuyableAmount(this.layer, this.id))}<br>Cost: ${format(this.cost())} essence<br>Effect: +${format(this.effect())}% remnants</span>` },
            canAfford() { return player[this.layer].points.gte(this.cost()) },
            buy() {
                player[this.layer].points = player[this.layer].points.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            effect() {return getBuyableAmount(this.layer, this.id).mul(10)},
        },
    },
    milestones: {
        0: {
            requirementDescription() {return `${format(1e40)} essence`},
            effectDescription: "Unlock artifact rarity filter.",
            done() { return player.e.points.gte(1e40) },
            unlocked() { return getBuyableAmount("b",13).gte(1) },
        },
    },
    clickables: {
        11: {
            display() {
                const data = player.e.equippedArtifacts.sculpture
                if (data.type != "none") {
                return `
                        <b>${Artifact.rarityNames(data.rarity)} ${data.type.charAt(0).toUpperCase() + data.type.slice(1)}</b><br>
                        Rarity: ${format(data.rarity)}%
                    `
                } else {
                    return `<h2>[Empty]</h2>`
                }
            },
            onClick() {
                const data = player.e.equippedArtifacts.sculpture
                if (data.type != "none") {
                    player.e.selected = player.e.selected != "sculpture" ? "sculpture" : "none"
                }
            },
            canClick() {return true},
            style() {
                let style = {"background-color": "white"}
                const data = player.e.equippedArtifacts.sculpture
                if (data.type != "none") {
                    style["background-color"] = "#ff8484"
                    if (player.e.selected == "sculpture") style["background-color"] = "#ffffff"
                    style["border-width"] = "4px"
                    style["border-color"] = Artifact.rarityNames(data.rarity, true)
                }
                return style
            },
            tooltip() {
                const data = player.e.equippedArtifacts.sculpture
                const initialValue = ""
                return data == null || data.effects == null ? null : Artifact.displayEffects(data).reduce((acc, cur) => acc + cur + "<br>", initialValue) + `<span style="font-size:10px">Recycle Value: ${formatWhole(Artifact.getRemnants(data.rarity))} remnants</span>`
            },
        },
        12: {
            display() {
                const data = player.e.equippedArtifacts.pillar
                if (data.type != "none") {
                return `
                        <b>${Artifact.rarityNames(data.rarity)} ${data.type.charAt(0).toUpperCase() + data.type.slice(1)}</b><br>
                        Rarity: ${format(data.rarity)}%
                    `
                } else {
                    return `<h2>[Empty]</h2>`
                }
            },
            onClick() {
                const data = player.e.equippedArtifacts.pillar
                if (data.type != "none") {
                    player.e.selected = player.e.selected != "pillar" ? "pillar" : "none"
                }
            },
            canClick() {return true},
            style() {
                let style = {"background-color": "white"}
                const data = player.e.equippedArtifacts.pillar
                if (data.type != "none") {
                    style["background-color"] = "#ff8484"
                    if (player.e.selected == "pillar") style["background-color"] = "#ffffff"
                    style["border-width"] = "4px"
                    style["border-color"] = Artifact.rarityNames(data.rarity, true)
                }
                return style
            },
            tooltip() {
                const data = player.e.equippedArtifacts.pillar
                const initialValue = ""
                return data == null || data.effects == null ? "" : Artifact.displayEffects(data).reduce((acc, cur) => acc + cur + "<br>", initialValue) + `<span style="font-size:10px">Recycle Value: ${formatWhole(Artifact.getRemnants(data.rarity))} remnants</span>`
            },
        },
        13: {
            display() {return `Mode: ${player.e.canEquip ? "SELECT" : "RECYCLE"}`},
            onClick() {player.e.canEquip = !player.e.canEquip},
            canClick() {return true},
            style() {
                let style = {"max-width": "90px", "min-height": "90px"}
                return style
            },
        },
        14: {
            display() {return `Sort by rarity`},
            onClick() {
                let arr = []

                for (const i of layers.e.artifactGrid()) {
                    arr.push(player.e.grid[i])
                    player.e.grid[i] = 0
                }

                arr.sort((a, b) => b.rarity - a.rarity)

                let counter = 0
                for (const i of layers.e.artifactGrid()) {
                    player.e.grid[i] = arr[counter]
                    counter++
                    if (counter == arr.length) break
                }
            },
            canClick() {return true},
            style() {
                let style = {"max-width": "90px", "min-height": "90px"}
                return style
            },
        },
        15: {
            display() {return `Automatically recycle artifacts below rarity ${format(player.e.filterPercent)}%`},
            onClick() {
                let x = prompt("Please input a number from 0-101.")
                if(new Decimal(x).isNan()) return
                player.e.filterPercent = Math.max(Math.min(new Decimal(x).toNumber(), 101), 0)
            },
            canClick() {return true},
            style() {
                let style = {"max-width": "90px", "min-height": "90px"}
                return style
            },
            unlocked() {return hasMilestone("e", 0)}
        },
        21: {
            display() {
                const data = player.e.selected == "none" ? {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)} : player.e.equippedArtifacts[player.e.selected]
                return `Upgrade Effect 1<br>${formatWhole(Artifact.getUpgradeCost(data.rarity, data.upgrades[0], data.type))} remnants`
            },
            onClick() {
                const data = player.e.selected == "none" ? {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)} : player.e.equippedArtifacts[player.e.selected]
                const cost = Artifact.getUpgradeCost(data.rarity, data.upgrades[0], data.type)
                player.e.equippedArtifacts[player.e.selected].remnants = new Decimal(player.e.equippedArtifacts[player.e.selected].remnants).add(cost)
                player.e.equippedArtifacts[player.e.selected].upgrades[0]++
            },
            canClick() {
                const data = player.e.selected == "none" ? {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)} : player.e.equippedArtifacts[player.e.selected]
                const cost = Artifact.getUpgradeCost(data.rarity, data.upgrades[0], data.type)
                return player.e.remnants.sub(data.remnants).gte(cost)
            },
            style() {
                let style = {"max-width": "100px", "min-height": "100px"}
                return style
            },
        },
        22: {
            display() {
                const data = player.e.selected == "none" ? {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)} : player.e.equippedArtifacts[player.e.selected]
                return `Upgrade Effect 2<br>${formatWhole(Artifact.getUpgradeCost(data.rarity, data.upgrades[1], data.type))} remnants`
            },
            onClick() {
                const data = player.e.selected == "none" ? {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)} : player.e.equippedArtifacts[player.e.selected]
                const cost = Artifact.getUpgradeCost(data.rarity, data.upgrades[1], data.type)
                player.e.equippedArtifacts[player.e.selected].remnants = new Decimal(player.e.equippedArtifacts[player.e.selected].remnants).add(cost)
                player.e.equippedArtifacts[player.e.selected].upgrades[1]++
            },
            canClick() {
                const data = player.e.selected == "none" ? {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)} : player.e.equippedArtifacts[player.e.selected]
                const cost = Artifact.getUpgradeCost(data.rarity, data.upgrades[1], data.type)
                return player.e.remnants.sub(data.remnants).gte(cost)
            },
            style() {
                let style = {"max-width": "100px", "min-height": "100px"}
                return style
            },
        },
        23: {
            display() {
                const data = player.e.selected == "none" ? {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)} : player.e.equippedArtifacts[player.e.selected]
                return `Upgrade Effect 3<br>${formatWhole(Artifact.getUpgradeCost(data.rarity, data.upgrades[2], data.type))} remnants`
            },
            onClick() {
                const data = player.e.selected == "none" ? {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)} : player.e.equippedArtifacts[player.e.selected]
                const cost = Artifact.getUpgradeCost(data.rarity, data.upgrades[2], data.type)
                player.e.equippedArtifacts[player.e.selected].remnants = new Decimal(player.e.equippedArtifacts[player.e.selected].remnants).add(cost)
                player.e.equippedArtifacts[player.e.selected].upgrades[2]++
            },
            canClick() {
                const data = player.e.selected == "none" ? {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)} : player.e.equippedArtifacts[player.e.selected]
                const cost = Artifact.getUpgradeCost(data.rarity, data.upgrades[2], data.type)
                return player.e.remnants.sub(data.remnants).gte(cost)
            },
            style() {
                let style = {"max-width": "100px", "min-height": "100px"}
                return style
            },
        },
        24: {
            display() {
                const data = player.e.selected == "none" ? {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)} : player.e.equippedArtifacts[player.e.selected]
                return `Upgrade Effect 4<br>${formatWhole(Artifact.getUpgradeCost(data.rarity, data.upgrades[3], data.type))} remnants`
            },
            onClick() {
                const data = player.e.selected == "none" ? {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)} : player.e.equippedArtifacts[player.e.selected]
                const cost = Artifact.getUpgradeCost(data.rarity, data.upgrades[3], data.type)
                player.e.equippedArtifacts[player.e.selected].remnants = new Decimal(player.e.equippedArtifacts[player.e.selected].remnants).add(cost)
                player.e.equippedArtifacts[player.e.selected].upgrades[3]++
            },
            canClick() {
                const data = player.e.selected == "none" ? {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)} : player.e.equippedArtifacts[player.e.selected]
                const cost = Artifact.getUpgradeCost(data.rarity, data.upgrades[3], data.type)
                return player.e.remnants.sub(data.remnants).gte(cost)
            },
            style() {
                let style = {"max-width": "100px", "min-height": "100px"}
                return style
            },
            unlocked() {return player.e.selected != "none" && player.e.equippedArtifacts[player.e.selected].rarity > 70},
        },
        25: {
            display() {return `Unequip`},
            onClick() {
                const data = player.e.equippedArtifacts[player.e.selected]
                for (const i of layers.e.artifactGrid()) {
                    if (player.e.grid[i] == 0) {
                        player.e.grid[i] = data
                        player.e.equippedArtifacts[player.e.selected] = {type: "none", rarity: 0, effects: 0, upgrades: [0, 0, 0, 0], remnants: new Decimal(0)}
                        player.e.selected = "none"
                        break
                    }
                }
            },
            canClick() {return true},
            style() {
                let style = {"max-width": "100px", "min-height": "100px"}
                return style
            },
        },
    },
    grid: {
        rows: 6,
        cols: 6,
        getStartData() {
            return 0
        },
        getCanClick(data) {
            return typeof data == "object"
        },
        onClick(data, id) {
            if (player.e.canEquip) {
                if (player.e.equippedArtifacts[data.type].type == "none") {
                    if (Array.isArray(player.e.equippedArtifacts)) player.e.equippedArtifacts = {...player.e.equippedArtifacts}
                    player.e.equippedArtifacts[data.type] = {...data}
                    player.e.grid[id] = 0
                }
            } else {
                player.e.remnants = player.e.remnants.add(Artifact.getRemnants(data.rarity))
                player.e.grid[id] = 0
            }
        },
        getDisplay(data) {
            if (typeof data == "object") {
                return `
                        <b>${Artifact.rarityNames(data.rarity)} ${data.type.charAt(0).toUpperCase() + data.type.slice(1)}</b><br>
                        Rarity: ${format(data.rarity)}%
                    `
            } else {
                return ""
            }
        },
        getStyle(data) {
            const style = {}
            style["max-width"] = "120px"
            style["max-height"] = "120px"
            if (typeof data != "object") style["background-color"] = "#741e1e"
            if (typeof data == "object") {
                style["background-color"] = "#ff8484"
                style["border-width"] = "4px"
                style["border-color"] = Artifact.rarityNames(data.rarity, true)
            }
            return style
        },
        getTooltip(data) {
            const initialValue = ""
            return data == null || data.effects == null ? null : Artifact.displayEffects(data).reduce((acc, cur) => acc + cur + "<br>", initialValue) + `<span style="font-size:10px">Recycle Value: ${formatWhole(Artifact.getRemnants(data.rarity))} remnants</span>`
        }
    },
})

class Artifact {
    type;
    rarity = 0
    effects = 0
    upgrades = [0, 0, 0, 0]
    remnants = new Decimal(0)

    constructor(type = null, rarity = null, effects = null) {
        if (type == null) {
            let choices = ["sculpture", "pillar"]
            this.type = choices[Math.floor(Math.random() * choices.length)]
        } else {
            this.type = type
        }
        this.rarity = rarity == null ? Artifact.rollRarity() : rarity
        this.effects = effects == null ? Artifact.rollEffects(this.rarity) : effects
    }

   static rollRarity() {
        let X = Math.abs(Artifact.gaussianRandom()) // random variable based on normal dist
        return Math.min(X ** 0.7 * buyableEffect("e", 11), 100)
   }

   // Standard Normal variate using Box-Muller transform (from StackOverflow)
   static gaussianRandom(mean=0, stdev=1) {
        const u = 1 - Math.random(); // Converting [0,1) to (0,1]
        const v = Math.random();
        const z = Math.sqrt( -2.0 * Math.log( u ) ) * Math.cos( 2.0 * Math.PI * v );
        // Transform to the desired mean and standard deviation:
        return z * stdev + mean;
   }

   static rarityNames(rarity, seekingColor = false) {
        if (rarity <= 20) {
            return seekingColor ? "#8c8c8c" : "Common"
        } else if (rarity <= 40) {
            return seekingColor ? "#2ec766" : "Uncommon"
        } else if (rarity <= 50) {
            return seekingColor ? "#6cc9fe" : "Rare"
        } else if (rarity <= 60) {
            return seekingColor ? "#864bd3" : "Epic"
        } else if (rarity <= 70) {
            return seekingColor ? "#ce7100" : "Legendary"
        } else if (rarity <= 80) {
            return seekingColor ? "#dd0000" : "Magnificent"
        } else if (rarity <= 90) {
            return seekingColor ? "#4450d3" : "Divine"
        } else if (rarity <= 99) {
            return seekingColor ? "#d430cc" : "Ludicrous"
        } else {
            return seekingColor ? "#e0e000" : "Perfect"
        }
   }

   static rollEffects(rarity) {
        let effectsTable = [1, 2, 4, 8, 16, 32, 64]
        let numEffects = 3
        let sum = 0
        if (rarity > 70) numEffects = 4
        for (let i = 0; i < numEffects; i++) {
            const rand = Math.floor(Math.random() * effectsTable.length)
            sum += effectsTable[rand]
            effectsTable = effectsTable.filter(num => num !== effectsTable[rand])
        }
        return sum
   }

   static displayEffects(artifact) {
        let effectNames = []
        let eff = artifact.effects
        let effectSpansTable = [
            "<span style='color: #ff56f7'>", "<span style='color: #6cc9fe'>",
            "<span style='color: #8c51d8'>", "<span style='color: #2ec766'>",
            "<span style='color: #e56b00'>", "<span style='color: #9cd3b0'>",
            "<span style='color: #2e3fff'>"
        ]
        let effectNamesTable = [
            "x essence, based on matter", "x essence, based on fluid",
            "x essence, based on chips", "x essence, based on strings",
            "x essence, based on boxes", "x essence, based on tokens",
            "x essence, based on knights", "x matter, based on essence",
            "x fluid, based on essence", "x chips, based on essence",
            "x strings, based on essence", "x boxes, based on essence",
            "x tokens, based on essence", "x knights, based on essence"
        ]
        for (let i = 6; i >= 0; i--) {
            if (2 ** i <= eff) {
                eff -= 2 ** i
                effectNames.push(effectSpansTable[i] + format(Artifact.getEffect(artifact, artifact.type == "pillar" ? i + 7 : i)) + effectNamesTable[artifact.type == "pillar" ? i + 7 : i] + "<br>(Upgraded " + artifact.upgrades[(artifact.rarity > 70 ? 3 : 2) - effectNames.length] + "x)</span>")
            }
        }
        return effectNames.toReversed()
   }

   static trackEffects(artifact) {
        let effectNums = []
        let eff = artifact.effects
        for (let i = 6; i >= 0; i--) {
            if (2 ** i <= eff) {
                eff -= 2 ** i
                effectNums.push([artifact.type == "pillar" ? i + 7 : i, artifact.upgrades[(artifact.rarity > 70 ? 3 : 2) - effectNums.length]])
            }
        }
        return effectNums.toSorted((a, b) => a - b)
   }

   static getRemnants(rarity) {
        return new Decimal((rarity + 1) ** 1.2).mul(Decimal.add(1, buyableEffect("e", 13).div(100))).mul(Decimal.add(1, buyableEffect("tr", 33).div(100))).floor()
   }

   static getUpgradeCost(rarity, upgrades, type) {
        return upgrades >= 50 && type == "pillar" ? new Decimal(Infinity) : Decimal.mul(rarity + 1, Decimal.pow(1.1, upgrades))
   }

   static getEffect(artifact, x) {
        const effectsArray = Artifact.trackEffects(artifact)
        const upgrades = !(effectsArray.map(arr => arr[0]).includes(x)) ? 0 : effectsArray.filter(arr => arr[0] == x)[0][1]
        switch (x) {
            // SCULPTURE EFFECTS
            case 0: // essence gain based on matter
                return player.m.points.add(1).log10().add(1).div(1000000).pow(Decimal.pow(1.02, artifact.rarity)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            case 1: // essence gain based on fluid
                return player.f.points.add(1).log10().add(1).div(10000).pow(Decimal.pow(1.02, artifact.rarity)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            case 2: // essence gain based on chips
                return player.c.points.add(1).log10().add(1).div(4000).pow(Decimal.pow(1.02, artifact.rarity)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            case 3: // essence gain based on strings
                return player.s.points.add(1).log10().add(1).div(100000).pow(Decimal.pow(1.02, artifact.rarity)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            case 4: // essence gain based on boxes
                return player.b.points.add(1).log10().add(1).div(1000).pow(Decimal.pow(1.02, artifact.rarity)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            case 5: // essence gain based on tokens
                return player.t.points.add(1).log10().add(1).div(250).pow(Decimal.pow(1.02, artifact.rarity)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            case 6: // essence gain based on knights
                return player.k.points.add(1).log10().add(1).div(15).pow(Decimal.pow(1.02, artifact.rarity)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            
            // PILLAR EFFECTS
            case 7: // matter gain based on essence
                return player.e.points.add(1).log10().add(1).pow(Decimal.mul(5000, artifact.rarity ** 0.5)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            case 8: // fluid gain based on essence
                return player.e.points.add(1).log10().add(1).pow(Decimal.mul(50, artifact.rarity ** 0.5)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            case 9: // chips gain based on essence
                return player.e.points.add(1).log10().add(1).pow(Decimal.mul(20, artifact.rarity ** 0.5)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            case 10: // strings gain based on essence
                return player.e.points.add(1).log10().add(1).pow(Decimal.mul(500, artifact.rarity ** 0.5)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            case 11: // boxes gain based on essence
                return player.e.points.add(1).log10().add(1).pow(Decimal.mul(7.5, artifact.rarity ** 0.5)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            case 12: // tokens gain based on essence
                return player.e.points.add(1).log10().add(1).pow(Decimal.mul(1.25, artifact.rarity ** 0.5)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
            case 13: // knights gain based on essence
                return player.e.points.add(1).log10().add(1).pow(Decimal.mul(0.1, artifact.rarity ** 0.5)).add(1).pow(Decimal.add(1, upgrades / 20))
                break
        }
   }

   static hasEffect(artifact, x) {
        return Artifact.trackEffects(artifact).filter(arr => arr[0] == x).length > 0
   }
}