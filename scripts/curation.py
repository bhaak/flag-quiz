"""Curated names, aliases and continent assignments for the flag quiz."""

CONTINENTS = ["Europe", "Asia", "Africa", "North America", "South America", "Oceania"]

# ISO alpha-2 code to continent. Transcontinental countries are assigned once:
# Russia to Europe, Turkey, Cyprus and Kazakhstan to Asia, Egypt to Africa.
CONTINENT_BY_ISO = {
    # Europe
    "AD": "Europe", "AL": "Europe", "AT": "Europe", "BA": "Europe", "BE": "Europe",
    "BG": "Europe", "BY": "Europe", "CH": "Europe", "CZ": "Europe", "DE": "Europe",
    "DK": "Europe", "EE": "Europe", "ES": "Europe", "FI": "Europe", "FR": "Europe",
    "GB": "Europe", "GR": "Europe", "HR": "Europe", "HU": "Europe", "IE": "Europe",
    "IS": "Europe", "IT": "Europe", "LI": "Europe", "LT": "Europe", "LU": "Europe",
    "LV": "Europe", "MC": "Europe", "MD": "Europe", "ME": "Europe", "MK": "Europe",
    "MT": "Europe", "NL": "Europe", "NO": "Europe", "PL": "Europe", "PT": "Europe",
    "RO": "Europe", "RS": "Europe", "RU": "Europe", "SE": "Europe", "SI": "Europe",
    "SK": "Europe", "SM": "Europe", "UA": "Europe", "VA": "Europe", "XK": "Europe",
    # Asia
    "AE": "Asia", "AF": "Asia", "AM": "Asia", "AZ": "Asia", "BD": "Asia",
    "BH": "Asia", "BN": "Asia", "BT": "Asia", "CN": "Asia", "CY": "Asia",
    "GE": "Asia", "ID": "Asia", "IL": "Asia", "IN": "Asia", "IQ": "Asia",
    "IR": "Asia", "JO": "Asia", "JP": "Asia", "KG": "Asia", "KH": "Asia",
    "KP": "Asia", "KR": "Asia", "KW": "Asia", "KZ": "Asia", "LA": "Asia",
    "LB": "Asia", "LK": "Asia", "MM": "Asia", "MN": "Asia", "MV": "Asia",
    "MY": "Asia", "NP": "Asia", "OM": "Asia", "PH": "Asia", "PK": "Asia",
    "PS": "Asia", "QA": "Asia", "SA": "Asia", "SG": "Asia", "SY": "Asia",
    "TH": "Asia", "TJ": "Asia", "TL": "Asia", "TM": "Asia", "TR": "Asia",
    "TW": "Asia", "UZ": "Asia", "VN": "Asia", "YE": "Asia",
    # Africa
    "AO": "Africa", "BF": "Africa", "BI": "Africa", "BJ": "Africa", "BW": "Africa",
    "CD": "Africa", "CF": "Africa", "CG": "Africa", "CI": "Africa", "CM": "Africa",
    "CV": "Africa", "DJ": "Africa", "DZ": "Africa", "EG": "Africa", "ER": "Africa",
    "ET": "Africa", "GA": "Africa", "GH": "Africa", "GM": "Africa", "GN": "Africa",
    "GQ": "Africa", "GW": "Africa", "KE": "Africa", "KM": "Africa", "LR": "Africa",
    "LS": "Africa", "LY": "Africa", "MA": "Africa", "MG": "Africa", "ML": "Africa",
    "MR": "Africa", "MU": "Africa", "MW": "Africa", "MZ": "Africa", "NA": "Africa",
    "NE": "Africa", "NG": "Africa", "RW": "Africa", "SC": "Africa", "SD": "Africa",
    "SL": "Africa", "SN": "Africa", "SO": "Africa", "SS": "Africa", "ST": "Africa",
    "SZ": "Africa", "TD": "Africa", "TG": "Africa", "TN": "Africa", "TZ": "Africa",
    "UG": "Africa", "ZA": "Africa", "ZM": "Africa", "ZW": "Africa",
    # North America (including Central America and the Caribbean)
    "AG": "North America", "BB": "North America", "BS": "North America",
    "BZ": "North America", "CA": "North America", "CR": "North America",
    "CU": "North America", "DM": "North America", "DO": "North America",
    "GD": "North America", "GT": "North America", "HN": "North America",
    "HT": "North America", "JM": "North America", "KN": "North America",
    "LC": "North America", "MX": "North America", "NI": "North America",
    "PA": "North America", "SV": "North America", "TT": "North America",
    "US": "North America", "VC": "North America",
    # South America
    "AR": "South America", "BO": "South America", "BR": "South America",
    "CL": "South America", "CO": "South America", "EC": "South America",
    "GY": "South America", "PE": "South America", "PY": "South America",
    "SR": "South America", "UY": "South America", "VE": "South America",
    # Oceania
    "AU": "Oceania", "FJ": "Oceania", "FM": "Oceania", "KI": "Oceania",
    "MH": "Oceania", "NR": "Oceania", "NZ": "Oceania", "PG": "Oceania",
    "PW": "Oceania", "SB": "Oceania", "TO": "Oceania", "TV": "Oceania",
    "VU": "Oceania", "WS": "Oceania",
}

# Wikidata returns a few entities under a different ISO-less or long name.
ISO_OVERRIDES = {
    "Q756617": "DK",  # Kingdom of Denmark
}

# Display names that differ from the Wikidata labels: (German, English).
NAME_OVERRIDES = {
    "BS": ("Bahamas", "Bahamas"),
    "CN": ("China", "China"),
    "CZ": ("Tschechien", "Czechia"),
    "DK": ("Dänemark", "Denmark"),
    "FM": ("Mikronesien", "Micronesia"),
    "GM": ("Gambia", "Gambia"),
    "IE": ("Irland", "Ireland"),
    "NL": ("Niederlande", "Netherlands"),
    "NR": ("Nauru", "Nauru"),
}

# Additional search terms, mostly abbreviations and alternate names.
ALIASES = {
    "AE": {"de": ["VAE"], "en": ["UAE"]},
    "BN": {"de": ["Brunei Darussalam"], "en": ["Brunei Darussalam"]},
    "BO": {"de": ["Plurinationaler Staat Bolivien"], "en": ["Plurinational State of Bolivia"]},
    "CD": {"de": ["DR Kongo", "Kongo-Kinshasa"], "en": ["DR Congo", "DRC", "Congo-Kinshasa"]},
    "CG": {"de": ["Kongo-Brazzaville"], "en": ["Congo-Brazzaville"]},
    "CH": {"de": ["Schweizerische Eidgenossenschaft"], "en": ["Swiss Confederation"]},
    "CI": {"de": ["Côte d'Ivoire", "Cote d'Ivoire"], "en": ["Côte d'Ivoire", "Cote d'Ivoire"]},
    "CV": {"de": ["Cabo Verde"], "en": ["Cabo Verde"]},
    "CZ": {"de": ["Tschechische Republik"], "en": ["Czech Republic"]},
    "DE": {"de": ["Bundesrepublik Deutschland"], "en": ["Federal Republic of Germany"]},
    "FM": {"de": ["FSM"], "en": ["FSM"]},
    "GB": {"de": ["Großbritannien", "UK"], "en": ["UK", "Great Britain", "Britain"]},
    "IR": {"de": ["Islamische Republik Iran"], "en": ["Islamic Republic of Iran"]},
    "KP": {"de": ["DVRK"], "en": ["DPRK", "Democratic People's Republic of Korea"]},
    "KR": {"de": ["Republik Korea"], "en": ["Republic of Korea"]},
    "LA": {"de": [], "en": ["Lao PDR"]},
    "MD": {"de": ["Republik Moldau"], "en": ["Republic of Moldova"]},
    "MK": {"de": ["Mazedonien"], "en": ["Macedonia"]},
    "MM": {"de": ["Birma"], "en": ["Burma"]},
    "NL": {"de": ["Holland"], "en": ["Holland"]},
    "PS": {"de": ["Staat Palästina"], "en": ["State of Palestine"]},
    "RU": {"de": ["Russische Föderation"], "en": ["Russian Federation"]},
    "SZ": {"de": ["Swasiland"], "en": ["Swaziland"]},
    "TL": {"de": ["Timor-Leste"], "en": ["East Timor"]},
    "TR": {"de": ["Türkiye"], "en": ["Türkiye"]},
    "TW": {"de": ["Republik China"], "en": ["Republic of China", "ROC"]},
    "TZ": {"de": ["Vereinigte Republik Tansania"], "en": ["United Republic of Tanzania"]},
    "US": {"de": ["USA", "Vereinigte Staaten von Amerika"], "en": ["USA", "US", "United States of America"]},
    "VA": {"de": ["Vatikan", "Heiliger Stuhl"], "en": ["Vatican", "Holy See"]},
    "VE": {"de": ["Bolivarische Republik Venezuela"], "en": ["Bolivarian Republic of Venezuela"]},
    "VN": {"de": [], "en": ["Viet Nam"]},
    "XK": {"de": ["Republik Kosovo"], "en": ["Republic of Kosovo"]},
}
