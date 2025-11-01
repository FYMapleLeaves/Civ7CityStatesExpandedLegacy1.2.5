CREATE TABLE IF NOT EXISTS 'ModCityStateTypes'
(
CityStateType TEXT NOT NULL,
CityStateColor TEXT NOT NULL,
YieldType  TEXT NOT NULL,
CityStateIcon TEXT NOT NULL,
CityStateColoredIcon TEXT NOT NULL,
FOREIGN KEY ("CityStateType") REFERENCES "CityStateTypes"("CityStateType") ON DELETE CASCADE ON UPDATE CASCADE
PRIMARY KEY (CityStateType)
);

INSERT INTO ModCityStateTypes
    (CityStateType,             CityStateColor,       YieldType,           CityStateIcon,                                                                   CityStateColoredIcon)
VALUES
    ('MILITARISTIC',           '#AF1B1C',         'YIELD_PRODUCTION',   'url(fs://game/bonustype_militaristic.png)',                                    'url(fs://game/bonus_militaristic.png)'),
    ('SCIENTIFIC',             '#4D7C96',         'YIELD_SCIENCE',      'url(fs://game/bonustype_scientific.png)',                                      'url(fs://game/bonus_scientific.png)'),
    ('ECONOMIC',               '#FFD553',         'YIELD_GOLD',         'url(fs://game/bonustype_economic.png)',                                        'url(fs://game/bonus_economic.png)'),
    ('CULTURAL',               '#892BB3',         'YIELD_CULTURE',      'url(fs://game/bonustype_cultural.png)',                                        'url(fs://game/bonus_cultural.png)'),
    ('AGRICULTURAL',           '#7fff00',         'YIELD_FOOD',         'url(fs://game/ml-city-states-expanded/textures/bonustype_agricultural.png)',   'url(fs://game/ml-city-states-expanded/textures/bonus_agricultural.png)'),
    ('INDUSTRIAL',             '#f8f8ff',         'YIELD_PRODUCTION',   'url(fs://game/ml-city-states-expanded/textures/bonustype_industrial.png)',     'url(fs://game/ml-city-states-expanded/textures/bonus_industrial.png)'),
    ('HAPPINESS',              '#ff8c00',         'YIELD_HAPPINESS',    'url(fs://game/ml-city-states-expanded/textures/bonustype_happiness.png)',      'url(fs://game/ml-city-states-expanded/textures/bonus_happiness.png)'),
    ('EXPANSIONIST',            '#00A717',         'YIELD_FOOD',         'url(fs://game/bonustype_expansionist.png)',                                   'url(fs://game/bonustype_expansionist.png)'),
    ('DIPLOMATIC',              '#255BE4',         'YIELD_DIPLOMACY',    'url(fs://game/bonustype_diplomatic.png)',                                     'url(fs://game/bonustype_diplomatic.png)');