import { D as DiploRibbonData, a as RibbonStatsToggleStatus, U as UpdateDiploRibbonEvent } from '/base-standard/ui/diplo-ribbon/model-diplo-ribbon.chunk.js';
import { RaiseDiplomacyEvent } from '/base-standard/ui/diplomacy/diplomacy-events.js';
import { MustGetElement } from '/core/ui/utilities/utilities-dom.chunk.js';

export class MapleLeavesCityStates_PlayerDiplomacyActionPanelDecorator {
    constructor(component) {
        this.component = component;
        component.mlcs_Component = this;

        this.wrapFunctions(this.component);
    }

    wrapFunctions(component) {
        // const c_prototype = Object.getPrototypeOf(component);
        // if (MapleLeavesCityStates_PlayerDiplomacyActionPanelDecorator.c_prototype == c_prototype) return;
        // // patch component methods
        // const proto = MapleLeavesCityStates_PlayerDiplomacyActionPanelDecorator.c_prototype = c_prototype;

        // const originalFunc = proto.populateRelationshipInfo;
        // if (!originalFunc) {
        //     console.error("PlayerDiplomacyActionPanelDecorator: Could not find 'populateRelationshipInfo' to wrap. Aborting decoration.");
        //     return;
        // }
        // console.error("PlayerDiplomacyActionPanelDecorator: 001");

        // const m_populateRelationshipInfo = this.mlcs_populateRelationshipInfo;
        // proto.populateRelationshipInfo = (...args) => {

        //     const mlcs_rv = m_populateRelationshipInfo.apply(this.mlcs_Component, ...args)
        //     return mlcs_rv
        // };
        // console.error("PlayerDiplomacyActionPanelDecorator: Successfully wrapped 'populateRelationshipInfo'.");

        const originalFunc = this.component.populateRelationshipInfo;
        if (!originalFunc) {
            console.error("PlayerDiplomacyActionPanelDecorator: Could not find 'populateRelationshipInfo' to wrap. Aborting decoration.");
            return;
        }
        const boundOriginalFunc = originalFunc.bind(this.component);
        this.component.populateRelationshipInfo = (...args) => {
            // const result = boundOriginalFunc(...args);
            const localPlayerDiplomacy = Players.get(GameContext.localPlayerID)?.Diplomacy;
            if (!localPlayerDiplomacy) {
                console.error(
                    "panel-diplomacy-actions: Attempting to populate citystate/independent relationships, but no player diplomacy object for local player."
                );
            return;
            }
            const relationshipContainer = MustGetElement(
                "#panel-diplomacy-actions__relationship-event-container",
                this.component.Root
            );
            while (relationshipContainer.hasChildNodes()) {
                relationshipContainer.removeChild(relationshipContainer.lastChild);
            }
            const relationshipHeader = document.createElement("div");
            relationshipHeader.classList.add("flex", "flex-col", "justify-center", "items-center");
            const relationshipTitle = document.createElement("fxs-header");
            relationshipTitle.classList.add("text-secondary", "uppercase", "mb-2", "font-title", "text-base");
            relationshipTitle.setAttribute("title", "LOC_DIPLOMACY_ACTIONS_RELATIONSHIPS_HEADER");
            relationshipTitle.setAttribute("filigree-style", "h4");
            relationshipHeader.appendChild(relationshipTitle);
            const relationshipName = document.createElement("div");
            relationshipName.classList.add("font-title", "text-base");
            relationshipName.innerHTML = Locale.stylize("LOC_DIPLOMACY_ACTIONS_INDEPENDENTS_AND_CITY_STATES");
            relationshipHeader.appendChild(relationshipName);
            const metCityStates = [];
            const metIndependents = [];
            Players.getAlive().forEach((player) => {
                if (player.isIndependent && localPlayerDiplomacy.hasMet(player.id)) {
                    if (!Players.get(player.id)?.Diplomacy?.hasBeenDispersed()) {
                    metIndependents.push(player);
                    }
                } else if (player.isMinor && localPlayerDiplomacy.hasMet(player.id)) {
                    metCityStates.push(player);
                }
            });
            if (metCityStates.length > 0) {
                const header = document.createElement("fxs-header");
                header.classList.add("relative");
                header.setAttribute("title", "LOC_UI_CITYSTATE_BONUS_CHOOSER_SUBTITLE");
                header.setAttribute("filigree-style", "h3");
                relationshipContainer.appendChild(header);
                const collapseButton = document.createElement("fxs-minus-plus");
                collapseButton.classList.add("absolute", "top-1", "right-5");
                collapseButton.setAttribute("type", "minus");
                collapseButton.setAttribute("tabindex", "-1");
                header.appendChild(collapseButton);
                if (this.component.firstFocusSection == null) {
                    this.component.firstFocusSection = collapseButton;
                }
                const itemContainer = document.createElement("fxs-vslot");
                itemContainer.classList.add(
                    "overflow-hidden",
                    "transition-all",
                    "duration-100",
                    "scale-y-100",
                    "origin-top"
                );

                // do sorting
                const sorted_metCityStates = [...metCityStates];
                sorted_metCityStates.sort((a_player, b_player) => {

                    const a_csType = this.mlcs_getCityStateType(a_player)
                    const b_csType = this.mlcs_getCityStateType(b_player)
                    if (!a_csType){
                        return true
                    } 
                    const strA = a_csType.toLowerCase(); // 忽略大小写
                    const strB = b_csType.toLowerCase();
                    
                    // 使用localeCompare进行字符串比较
                    return strA.localeCompare(strB);
                });                

                sorted_metCityStates.forEach((player) => {
                    itemContainer.appendChild(this.mlcs_createMinorPlayerListItem(player));
                });
                collapseButton.addEventListener("action-activate", () => {
                    this.component.onCollapseActionSection(collapseButton, itemContainer);
                });
                relationshipContainer.appendChild(itemContainer);
            }
            if (metIndependents.length > 0) {
                const header = document.createElement("fxs-header");
                header.classList.add("relative");
                header.setAttribute("title", "LOC_DIPLOMACY_ACTIONS_INDEPENDENTS_HEADER");
                header.setAttribute("filigree-style", "h3");
                relationshipContainer.appendChild(header);
                const collapseButton = document.createElement("fxs-minus-plus");
                collapseButton.classList.add("absolute", "top-1", "right-5");
                collapseButton.setAttribute("type", "minus");
                collapseButton.setAttribute("tabindex", "-1");
                header.appendChild(collapseButton);
                if (this.component.firstFocusSection == null) {
                    this.component.firstFocusSection = collapseButton;
                }
                const itemContainer = document.createElement("fxs-vslot");
                itemContainer.classList.add(
                    "overflow-hidden",
                    "transition-all",
                    "duration-100",
                    "scale-y-100",
                    "origin-top"
                );

                // do sorting
                const sorted_metIndependents = [...metIndependents];
                sorted_metIndependents.sort((a_player, b_player) => {

                    const a_csType = this.mlcs_getCityStateType(a_player)
                    const b_csType = this.mlcs_getCityStateType(b_player)
                    if (!a_csType || !b_csType){
                        return true
                    } 
                    const strA = a_csType.toLowerCase(); // 忽略大小写
                    const strB = b_csType.toLowerCase();
                    
                    // 使用localeCompare进行字符串比较
                    return strA.localeCompare(strB);
                }); 

                sorted_metIndependents.forEach((player) => {
                    itemContainer.appendChild(this.mlcs_createMinorPlayerListItem(player));
                });
                collapseButton.addEventListener("action-activate", () => {
                    this.component.onCollapseActionSection(collapseButton, itemContainer);
                });
                relationshipContainer.appendChild(itemContainer);
            }
            
            return 
            // return result;
        };
        console.error("PlayerDiplomacyActionPanelDecorator: Successfully wrapped 'populateRelationshipInfo'.");
    }

    mlcs_getCityStateType(player){
        let indCivType = undefined;
        GameInfo.Independents.forEach(indDef => {
            if (player.civilizationAdjective == indDef.CityStateName) {
                indCivType = indDef.CityStateType;
            }
        });
        return indCivType
    }

    mlcs_createMinorPlayerListItem(player) {
        // console.error("PlayerDiplomacyActionPanelDecorator: 002");
        // console.error("PlayerDiplomacyActionPanelDecorator: player", player);
        // console.error("PlayerDiplomacyActionPanelDecorator: player.id", player.id);

        const playerListItem = document.createElement("chooser-item");
        playerListItem.classList.add(
        "chooser-item_unlocked",
        "py-2",
        "flex",
        "grow",
        "flex-row",
        "justify-start",
        "items-center",
        "mb-2",
        "w-136"
        );
        playerListItem.setAttribute("tabindex", "-1");
        playerListItem.setAttribute("data-audio-group-ref", "audio-diplo-project-reaction");
        playerListItem.setAttribute("data-audio-activate-ref", "data-audio-leader-response");
        const iconContainer = document.createElement("div");
        iconContainer.classList.value = "chooser-item__icon flex self-center items-center justify-center pointer-events-none relative";
        playerListItem.appendChild(iconContainer);
        const iconImage = document.createElement("div");
        iconImage.classList.value = "chooser-item__icon-image relative flex flex-col items-center justify-center";
        iconContainer.appendChild(iconImage);

        // console.error("PlayerDiplomacyActionPanelDecorator: 003");

        // bind image
        let cityStateIcon = undefined;
        let indCivType = this.mlcs_getCityStateType(player)

        if (GameInfo.ModCityStateTypes && indCivType){
            GameInfo.ModCityStateTypes.forEach(csDef => {
                if (indCivType == csDef.CityStateType) {
                    cityStateIcon = csDef.CityStateColoredIcon
                }
            });
            if (cityStateIcon) {
                iconImage.style.backgroundImage = cityStateIcon;
            }
            else{
                iconImage.style.backgroundImage = `url("fs://game/leader_portrait_independent")`;
            } 
        }
        else{
            iconImage.style.backgroundImage = `url("fs://game/leader_portrait_independent")`;
        }
        // end bind image

        let addSuzerainSuccess = false
        if (player.Influence && player.Influence.getSuzerain() != -1) {
            const suzerain = Configuration.getPlayer(player.Influence.getSuzerain());
            if (suzerain.leaderTypeName) {
                const localPlayerDiplomacy = Players.get(GameContext.localPlayerID)?.Diplomacy;
                if (!localPlayerDiplomacy) {
                    console.error(
                        "panel-diplomacy-actions: Attempting to create a suzerain icon, but no Diplomacy library for local player!"
                    );
                    return playerListItem;
                }
                const suzerainIcon = document.createElement("leader-icon");
                suzerainIcon.classList.add("mr-2", "mt-1", "w-16", "h-16");
                if (localPlayerDiplomacy.hasMet(suzerain.id) || GameContext.localPlayerID == suzerain.id) {
                    suzerainIcon.setAttribute("leader", suzerain.leaderTypeName);
                    suzerainIcon.setAttribute(
                        "bg-color",
                        UI.Player.getPrimaryColorValueAsString(player.Influence.getSuzerain())
                    );
                } 
                else {
                    suzerainIcon.setAttribute("leader", "LEADER_UNMET");
                }
                playerListItem.appendChild(suzerainIcon);

                addSuzerainSuccess = true
                
            }
        }
        const independentName = document.createElement("div");
        independentName.classList.add(
        "font-title",
        "text-sm",
        "mb-1",
        "m-3",
        "pointer-events-none",
        "font-fit-shrink",
        "relative"
        );
        independentName.innerHTML = Locale.stylize(player.civilizationFullName);
        playerListItem.appendChild(independentName);

        if (addSuzerainSuccess){
            // bind bonus text
            const bonusType = Game.CityStates.getBonusType(player.id);
            let bonusDefinition = undefined;
            bonusDefinition = GameInfo.CityStateBonuses.find(t => t.$hash == bonusType);
            if (bonusDefinition){
                const bonusItemTextContainer = document.createElement("div");
                bonusItemTextContainer.classList.value = "flex flex-col m-3 flex-auto";

                const bonusName = document.createElement("div");
                bonusName.classList.add(
                "font-title",
                "text-sm",
                "mb-1",
                "pointer-events-none",
                "font-fit-shrink",
                "relative"
                );
                bonusName.innerHTML = Locale.stylize(bonusDefinition.Name);
                bonusItemTextContainer.appendChild(bonusName);

                const bonusDesc = document.createElement("div");
                bonusDesc.classList.add(
                "font-body",
                "text-sm",
                "mb-1",
                "pointer-events-none",
                "font-fit-shrink",
                "relative"
                );
                bonusDesc.innerHTML = Locale.stylize(bonusDefinition.Description);
                bonusItemTextContainer.appendChild(bonusDesc);

                playerListItem.appendChild(bonusItemTextContainer);
            }
            // end bind bonus text
        }

        // show influence
        let ongoingActions = this.getOngoingInfluenceActionForMinorPlayer(player)
        if (ongoingActions && !addSuzerainSuccess){
            ongoingActions.forEach((action) => {

                const turnContainer = document.createElement("div");
                turnContainer.classList.value = "panel-diplomacy-actions__ongoing-action-turn-container relative flex items-center pr-2";
                playerListItem.appendChild(turnContainer);

                const actionName = document.createElement("div");
                actionName.classList.value = "font-title text-sm pl-1";
                actionName.innerHTML = Locale.compose("LOC_DIPLOMACY_ACTION_GIVE_INFLUENCE_TOKEN_START_ACTION_NAME");
                turnContainer.appendChild(actionName);

                const turnTimer = document.createElement("div");
                turnTimer.classList.add("panel-diplomacy-actions__ongoing-action-turn-timer");
                turnContainer.appendChild(turnTimer);

                const turnCount = document.createElement("div");
                turnCount.classList.value = "text-sm font-body pr-1";
                turnCount.innerHTML = Game.Diplomacy.getCompletionData(action.uniqueID).turnsToCompletion.toString();
                turnContainer.appendChild(turnCount);
                
            });
        }

        playerListItem.addEventListener("action-activate", () => {
            window.dispatchEvent(new RaiseDiplomacyEvent(player.id));
            window.dispatchEvent(new UpdateDiploRibbonEvent());
        });
        return playerListItem;
    }

    getOngoingInfluenceActionForMinorPlayer(player){
        let ongoingActions = undefined;
        ongoingActions = Game.Diplomacy.getPlayerEvents(GameContext.localPlayerID);
        if (!ongoingActions){
            return ongoingActions
        }
        ongoingActions = ongoingActions.filter((action) => {
            return (action.targetPlayer == player.id && action.revealed) && action.actionTypeName == "DIPLOMACY_ACTION_GIVE_INFLUENCE_TOKEN";
        });
        return ongoingActions
    }

    beforeAttach() {
    }

    afterAttach() {
    }

    beforeDetach() { 

    }
    afterDetach() { 

    }
}

// This part remains the same
Controls.decorate('panel-player-diplomacy-actions', (component) => new MapleLeavesCityStates_PlayerDiplomacyActionPanelDecorator(component));
console.error(`diplomacy-actions: MapleLeavesCityStates_PlayerDiplomacyActionPanelDecorator`);