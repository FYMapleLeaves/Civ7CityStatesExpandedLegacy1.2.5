
// import CityBannerManager from '/base-standard/ui/city-banners/city-banner-manager.js';
// import { RaiseDiplomacyEvent } from '/base-standard/ui/diplomacy/diplomacy-events.js';
import { B as BANNER_INVALID_LOCATION, C as CityBannerManager, a as BannerType, b as CityStatusType } from '/base-standard/ui/city-banners/city-banner-manager.chunk.js';
import { Icon } from '/core/ui/utilities/utilities-image.chunk.js';
import { MustGetElement } from '/core/ui/utilities/utilities-dom.chunk.js';
import { C as ComponentID } from '/core/ui/utilities/utilities-component-id.chunk.js';
// import { CreateElementTable } from '/core/ui/utilities/utilities-dom.js';
// import FxsActivatable from '/core/ui/components/fxs-activatable.js';
// const BANNER_ANCHOR_OFFSET = { x: 0, y: 0, z: 42 };

import { ml_ContainsString, ml_HexToHexInteger, ml_hexToRgb} from '/ml-city-states-expanded/ui/libs/mlcs-support.js';

export class MapleLeavesCityStates_CityBannersDecorator {

    constructor(component) {
        this.component = component;
        component.mlcs_Component = this;

        this.m_valid_yields = ["YIELD_FOOD", "YIELD_PRODUCTION", "YIELD_GOLD", 
            "YIELD_SCIENCE", "YIELD_CULTURE", "YIELD_HAPPINESS", "YIELD_DIPLOMACY"
        ];

        this.patchPrototypes(this.component);
    }
    patchPrototypes(component) {
        const c_prototype = Object.getPrototypeOf(component);
        if (MapleLeavesCityStates_CityBannersDecorator.c_prototype == c_prototype) return;
        // patch component methods
        const proto = MapleLeavesCityStates_CityBannersDecorator.c_prototype = c_prototype;

        // beforeBuildBanner
        const beforeBuildBanner = this.mlcs_beforeBuildBanner;
        // afterBuildBanner
        const afterBuildBanner = this.mlcs_afterBuildBanner;
        const buildBanner = proto.buildBanner;

        if (!buildBanner) {
            console.error("city-banners: Could not find 'buildBanner' to wrap. Aborting decoration.");
            return;
        }

        proto.buildBanner = function(...args) {
            const before_rv = beforeBuildBanner.apply(this.mlcs_Component, args);
            const c_rv = buildBanner.apply(this, args);
            const after_rv = afterBuildBanner.apply(this.mlcs_Component, args);
            return c_rv ?? (before_rv ?? after_rv);
        }
   
  
    }

    get isExplorationAge() {
        return Game.age == Game.getHash("AGE_EXPLORATION");
    }
    get isModernAge() {
        return Game.age == Game.getHash("AGE_MODERN");
    }

    beforeAttach() {

    }

    afterAttach() {

    }

    beforeDetach() {
    }

    afterDetach() {

    }

    /**
     * 修改城邦类型与颜色的对应方式
     */
    mlcs_beforeBuildBanner() {
        this.componentID = this.component.componentID;
        this.city = this.component.city;
    }
    mlcs_afterBuildBanner() {
        const city = this.city;
        const playerID = this.componentID.owner;
        const player = Players.get(playerID);
        if (!player) {
            console.error("Unable to (re)build banner due to not having a valid player: ", playerID);
            return;
        }
        let bannerType = BannerType.village;
        if (city) {
            bannerType = (player.isMinor ? BannerType.cityState : city.isTown ? BannerType.town : BannerType.city);
        }
        let bonusDefinition = undefined;
        let civSymbol = "";
        if (bannerType == BannerType.cityState || bannerType == BannerType.village) {
            let cityStateColor = "";
            let cityStateIcon = "";
            const bonusType = Game.CityStates.getBonusType(playerID);
            bonusDefinition = GameInfo.CityStateBonuses.find(t => t.$hash == bonusType);
 
            if (player) {
                let yieldType = '';
                let indCivType = GameInfo.Civilizations.lookup(player.civilizationType)?.CivilizationType;
                let imagePath = '';
                GameInfo.Independents.forEach(indDef => {
                    if (player.civilizationAdjective == indDef.CityStateName) {
                        indCivType = indDef.CityStateType;
                    }
                });

                // New Binding
                if (GameInfo.ModCityStateTypes){
                    GameInfo.ModCityStateTypes.forEach(csDef => {
                        if (indCivType == csDef.CityStateType) {
                            yieldType = csDef.YieldType
                            cityStateColor = csDef.CityStateColor
                            cityStateIcon = csDef.CityStateIcon
                        }
                    });
                    if (!(ml_ContainsString(this.m_valid_yields, yieldType))){
                        yieldType = ''
                    } 
                    // console.error(`city-banners: 001`);
                }
                else{
                    // console.error(`city-banners: 002`);
                    // Old Method
                    switch (indCivType) {
                        case "MILITARISTIC":
                            cityStateColor = "#AF1B1C";
                            cityStateIcon = "url('fs://game/bonustype_militaristic.png')";
                            break;
                        case "SCIENTIFIC":
                            yieldType = 'YIELD_SCIENCE';
                            cityStateColor = "#4D7C96";
                            cityStateIcon = "url('fs://game/bonustype_scientific.png')";
                            break;
                        case "ECONOMIC":
                            yieldType = 'YIELD_GOLD';
                            cityStateColor = "#FFD553";
                            cityStateIcon = "url('fs://game/bonustype_economic.png')";
                            break;
                        case "CULTURAL":
                            yieldType = 'YIELD_CULTURE';
                            cityStateColor = "#892BB3";
                            cityStateIcon = "url('fs://game/bonustype_cultural.png')";
                            break;
                        case "AGRICULTURAL":
                            yieldType = 'YIELD_GOLD';
                            cityStateColor = "#7fff00";
                            cityStateIcon = 'url(fs://game/ml-city-states-expanded/textures/bonustype_agricultural.png)';
                            break;
                        case "INDUSTRIAL":
                            cityStateColor = "#f8f8ff";
                            cityStateIcon = 'url(fs://game/ml-city-states-expanded/textures/bonustype_industrial.png)';
                            break;
                        case "HAPPINESS":
                            yieldType = 'YIELD_HAPPINESS';
                            cityStateColor = "#ff8c00";
                            cityStateIcon = 'url(fs://game/ml-city-states-expanded/textures/bonustype_happiness.png)';
                            break;
                        default:
                            cityStateColor = "#f0fff0";
                            cityStateIcon = "url('fs://game/dip_cs_unknown.png')";
                    }
                }

                imagePath = yieldType != '' ? "url(" + UI.getIconURL(yieldType, indCivType == "MILITARISTIC" ? "PLAYER_RELATIONSHIP" : "YIELD") + ")" : "url('fs://game/Action_Attack.png')";
                civSymbol = imagePath;
            }
            if (!bonusDefinition && bonusType != -1) {
                console.error(`city-banners: couldn't find definition for city-state bonus type ${bonusType}`);
            }
            this.mlcs_realizeCityStateType(cityStateColor, cityStateIcon);
            // console.error(`city-banners: end this.mlcs_realizeCityStateType`);
            this.mlcs_realizePlayerColors();
        }
    }
    mlcs_realizeCityStateType(color, icon) {
        const iconDiv = MustGetElement(".city-banner__city-state-icon", this.component.Root);
        iconDiv.style.backgroundImage = icon;
        iconDiv.style.fxsBackgroundImageTint = color;
    }
    mlcs_realizePlayerColors() {
        // console.error(`city-banners: 011`);
        const playerID = this.componentID.owner;
        const player = Players.get(playerID);
        if (!player) {
            return;
        }

        // console.error(`city-banners: 012`);

        let playerColorPri = UI.Player.getPrimaryColorValueAsString(this.componentID.owner);
        let playerColorSec = UI.Player.getSecondaryColorValueAsString(this.componentID.owner);

        let playerColorPri_temp = playerColorPri
        
        const city = this.city;
        let bannerType = BannerType.village;
        if (city) {
            bannerType = (player.isMinor ? BannerType.cityState : city.isTown ? BannerType.town : BannerType.city);
        }

        // 对村庄，second永远是黑色，pri是各种颜色？
        // 对城邦，second永远是白色，pri是各种颜色？
        // 我们这里只重新处理城邦的颜色！
        if (bannerType != BannerType.cityState && bannerType != BannerType.village) {
            return;
        }

        // console.error(`city-banners: 013`);

        playerColorPri = this.mlcs_cityStatePrimaryColor(player)
        playerColorSec = "rgb(0, 0, 0)"
        
        //Prevent unreadable color combos
        // if (playerColorPri == playerColorSec) {
        //     playerColorPri = "rgb(155, 0, 0)";
        // }

        // console.error(`city-banners: 014` + playerColorPri);
        // console.error(`city-banners: 014` + playerColorSec);

        this.component.Root.style.setProperty('--player-color-primary', playerColorPri);
        this.component.Root.style.setProperty('--player-color-secondary', playerColorSec);
        this.component.Root.style.display = "flex";

        console.error(`city-banners: remap color`);
    }
    mlcs_cityStatePrimaryColor(player) {
        let indCivType = "NONE"
        GameInfo.Independents.forEach(indDef => {
            if (player.civilizationAdjective == indDef.CityStateName) {
                indCivType = indDef.CityStateType;
            }
        });

        let playerColorPri = "rgb(255, 255, 255)"

        // New Binding
        if (GameInfo.ModCityStateTypes){
            GameInfo.ModCityStateTypes.forEach(csDef => {
                if (indCivType == csDef.CityStateType) {
                    playerColorPri = ml_hexToRgb(csDef.CityStateColor)
                }
            });
        }
        else{
            // Old Method
            switch (indCivType) {
                case "MILITARISTIC":
                    playerColorPri = ml_hexToRgb("#AF1B1C");
                    break;
                case "SCIENTIFIC":
                    playerColorPri = ml_hexToRgb("#4D7C96");
                    break;
                case "ECONOMIC":
                    playerColorPri = ml_hexToRgb("#FFD553");
                    break;
                case "CULTURAL":
                    playerColorPri = ml_hexToRgb("#892BB3");
                    break;
                case "AGRICULTURAL":
                    playerColorPri = ml_hexToRgb("#7fff00");
                    break;
                case "INDUSTRIAL":
                    playerColorPri = ml_hexToRgb("#f8f8ff");
                    break;
                case "HAPPINESS":
                    playerColorPri = ml_hexToRgb("#ff8c00");
                    break;
                default:
                    playerColorPri = "rgb(255, 255, 255)";
            }
        }

        return playerColorPri;
    }
    
}

Controls.decorate('city-banner', (component) => new MapleLeavesCityStates_CityBannersDecorator(component));
console.error(`city-banners: MapleLeavesCityStates_CityBannersDecorator`);