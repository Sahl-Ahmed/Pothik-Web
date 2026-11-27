/**
 * POTHIK (পথিক) — Interactive Bilingual Bangladesh Travel & Heritage App
 * Handles EN/বাংলা switching, 64-district distance matrix, smart filters,
 * destination guide modal, bus/train tabs, cost estimator, and itinerary print.
 */
(function () {
	'use strict';

	/* ======================================================================
	   1. Bilingual Dictionaries & Taxonomies
	   ====================================================================== */

	const DIVISIONS = [
		{ id: 'all', en: 'All Divisions', bn: 'সকল বিভাগ' },
		{ id: 'Dhaka', en: 'Dhaka', bn: 'ঢাকা' },
		{ id: 'Chattogram', en: 'Chattogram', bn: 'চট্টগ্রাম' },
		{ id: 'Sylhet', en: 'Sylhet', bn: 'সিলেট' },
		{ id: 'Khulna', en: 'Khulna', bn: 'খুলনা' },
		{ id: 'Rajshahi', en: 'Rajshahi', bn: 'রাজশাহী' },
		{ id: 'Rangpur', en: 'Rangpur', bn: 'রংপুর' },
		{ id: 'Barishal', en: 'Barishal', bn: 'বরিশাল' },
		{ id: 'Mymensingh', en: 'Mymensingh', bn: 'ময়মনসিংহ' }
	];

	const DIVISION_MAP = DIVISIONS.reduce(function (acc, d) {
		acc[d.id] = d;
		return acc;
	}, {});

	const CATEGORY_GROUPS = [
		{
			id: 'all',
			en: 'All Categories',
			bn: 'সকল ধরন',
			matches: null
		},
		{
			id: 'beach',
			en: 'Beach & Marine',
			bn: 'সমুদ্র ও দ্বীপ',
			matches: ['Beach & Marine', 'Beach & Sunrise-Sunset', 'Coral Island']
		},
		{
			id: 'hills',
			en: 'Hills & Clouds',
			bn: 'পাহাড় ও প্রকৃতি',
			matches: [
				'Hills & Clouds',
				'Adventure & Mountains',
				'Lake & Culture',
				'Rivers & Hills',
				'Tea Gardens & Rainforest',
				'Himalayan View & Tea'
			]
		},
		{
			id: 'wildlife',
			en: 'Wildlife & Forest',
			bn: 'বন্যপ্রাণী ও বন',
			matches: ['Wildlife & Forest']
		},
		{
			id: 'wetland',
			en: 'Wetland & Houseboat',
			bn: 'হাওর ও জলাভূমি',
			matches: ['Wetland & Houseboat', 'Wetland & Day Trip']
		},
		{
			id: 'heritage',
			en: 'Archaeology & Heritage',
			bn: 'প্রত্নতত্ত্ব ও ঐতিহ্য',
			matches: [
				'Archaeology & Heritage',
				'Historic Town & Architecture',
				'Islamic Heritage & UNESCO',
				'Mughal & Nawabi Heritage',
				'Terracotta Temple & History',
				'Music, Literature & Culture'
			]
		}
	];

	const CATEGORY_BN = {
		'Beach & Marine': 'সমুদ্র ও সৈকত',
		'Wildlife & Forest': 'বন্যপ্রাণী ও বন',
		'Hills & Clouds': 'পাহাড় ও মেঘ',
		'Coral Island': 'প্রবাল দ্বীপ',
		'Tea Gardens & Rainforest': 'চা বাগান ও চিরসবুজ বন',
		'Wetland & Houseboat': 'হাওর ও হাউজবোট',
		'Rivers & Hills': 'নদী ও পাহাড়',
		'Adventure & Mountains': 'অ্যাডভেঞ্চার ও পর্বত',
		'Lake & Culture': 'হ্রদ ও সংস্কৃতি',
		'Beach & Sunrise-Sunset': 'সৈকত ও সূর্যোদয়-সূর্যাস্ত',
		'Archaeology & Heritage': 'প্রত্নতত্ত্ব ও ঐতিহ্য',
		'Islamic Heritage & UNESCO': 'ইসলামী ঐতিহ্য ও ইউনেস্কো',
		'Historic Town & Architecture': 'ঐতিহাসিক নগর ও স্থাপত্য',
		'Mughal & Nawabi Heritage': 'মুঘল ও নবাবী ঐতিহ্য',
		'Terracotta Temple & History': 'পোড়ামাটির মন্দির ও ইতিহাস',
		'Himalayan View & Tea': 'হিমালয় দর্শন ও চা বাগান',
		'Wetland & Day Trip': 'হাওর ও দিনভ্রমণ',
		'Music, Literature & Culture': 'সংগীত, সাহিত্য ও সংস্কৃতি'
	};

	const I18N = {
		en: {
			skip_to_content: 'Skip to content',
			nav_destinations: 'Destinations',
			nav_calculator: 'Distance Calculator',
			nav_planning: 'Trip Planning',
			nav_plan_cta: 'Plan Route',
			hero_eyebrow: 'BANGLADESH TRAVEL & HERITAGE ARCHIVE',
			hero_title_lead: 'Discover Bangladesh, from',
			hero_title_accent: 'misty hills to living history.',
			hero_subtitle: 'Verified road distances from all 64 districts, direct bus and rail routes, transparent BDT trip budgets, and day-by-day itineraries—in English and Bangla.',
			search_label: 'Search destinations',
			search_placeholder: "Search Cox's Bazar, Sajek, Sundarbans, UNESCO...",
			hero_search_btn: 'Explore',
			stat_places: 'Curated Destinations',
			stat_districts: 'Districts Mapped',
			stat_divisions: 'Divisions Covered',
			read_guide_arrow: 'Read Destination Guide →',
			read_guide_short: 'Read Guide →',
			calc_eyebrow: '64-DISTRICT MATRIX',
			calc_title: 'Distance & Travel Time Calculator',
			calc_lead: 'Select your home district among all 64 districts of Bangladesh and any destination to inspect road kilometers, driving hours, and recommended bus or train connections.',
			calc_origin_label: 'Starting District (64 Districts)',
			calc_dest_label: 'Destination',
			calc_open_guide: 'Open Full Destination Guide →',
			calc_road_distance: 'Road Distance',
			calc_drive_time: 'Est. Travel Duration',
			nearest_hint: 'Click any card to open its full guide',
			dest_eyebrow: 'CURATED ARCHIVE',
			dest_title: 'Destinations Across Bangladesh',
			dest_lead: 'Filter by all 8 administrative divisions or landscape category to inspect route connections, historical essays, and multi-day budgets.',
			filter_search_placeholder: 'Filter by name, district, or keyword...',
			filter_reset: 'Reset Filters',
			filter_division_label: 'Division',
			filter_category_label: 'Category',
			show_all_destinations: 'Show All 18 Destinations',
			notes_eyebrow: 'FIELD METHODOLOGY',
			notes_title: 'Built for Practical Bangladeshi Travel',
			notes_lead: 'Every destination entry pairs historical context with verified highway distances, real coach and rail operators, and day-by-day pacing.',
			note_1_title: '64-District Distance Matrix',
			note_1_body: 'Distances reflect practical road corridors from every district headquarters across all 8 divisions, helping you gauge same-day vs. overnight departures.',
			note_2_title: 'Transparent BDT Cost Packages',
			note_2_body: 'Compare Budget, Standard, and Luxury tiers per person or for groups up to 15 travelers—accounting for local transport, stays, and meals.',
			note_3_title: 'Print-Ready Day Itineraries',
			note_3_body: 'Open any destination guide to review its 1 to 3-day schedule and print or save a clean itinerary PDF in either English or Bangla.',
			modal_back: '← Back to Destinations',
			print_itinerary: 'Print / Save Itinerary',
			best_time_label: 'Best Time to Visit:',
			trip_ticket_badge: 'TRIP TICKET',
			ticket_location: 'Division / District',
			ticket_origin: 'From District',
			ticket_distance: 'Road Distance',
			ticket_duration: 'Est. Drive',
			ticket_starting_budget: 'Starting Budget',
			what_is_special_title: 'What is Special',
			why_special_title: 'Why It Stands Out',
			history_title: 'Historical Background',
			how_to_go_title: 'How to Go',
			tab_bus: 'By Bus',
			tab_train: 'By Train',
			cost_estimator_title: 'Interactive Trip Cost Estimator',
			currency_bdt: 'Amounts in BDT (৳)',
			est_days_label: 'Trip Duration',
			est_style_label: 'Travel Style',
			est_travelers_label: 'Number of Travelers (1–15)',
			style_budget: 'Budget',
			style_standard: 'Standard',
			style_luxury: 'Luxury',
			est_per_person: 'Per Person',
			itinerary_title: 'Day-by-Day Trip Planner',
			footer_desc: 'An editorial travel and heritage archive across Bangladesh — connecting 64 districts to coasts, wetlands, hills, and living history.',
			footer_explore_heading: 'Explore',
			footer_divisions_heading: 'Divisions',
			footer_edition_heading: 'Archive Edition',
			footer_meta_1: '18 Curated Heritage & Nature Guides',
			footer_meta_2: '64 District Road Matrix Included',
			footer_meta_3: 'Light Editorial Edition · Offline Ready',
			footer_copy: '© 2026 POTHIK (পথিক) — Bangladesh Travel & Heritage Discovery Platform. Crafted by Sahl Ahmed.',
			back_to_top: 'Back to top ↑',
			div_Dhaka: 'Dhaka',
			div_Chattogram: 'Chattogram',
			div_Sylhet: 'Sylhet',
			div_Khulna: 'Khulna'
		},
		bn: {
			skip_to_content: 'মূল অংশে যান',
			nav_destinations: 'গন্তব্যসমূহ',
			nav_calculator: 'দূরত্ব ক্যালকুলেটর',
			nav_planning: 'ভ্রমণ পরিকল্পনা',
			nav_plan_cta: 'রুট দেখুন',
			hero_eyebrow: 'বাংলাদেশ ভ্রমণ ও ঐতিহ্য সংকলন',
			hero_title_lead: 'পাহাড়ের মেঘ থেকে প্রাচীন ঐতিহ্য—',
			hero_title_accent: 'বাংলাদেশকে নতুনভাবে চিনুন।',
			hero_subtitle: 'দেশের ৬৪টি জেলা থেকে সড়কপথের দূরত্ব, বাস ও ট্রেনের রুট, স্বচ্ছ বাজেট হিসাব এবং দিনভিত্তিক ভ্রমণ পরিকল্পনা—বাংলা ও ইংরেজিতে।',
			search_label: 'গন্তব্য খুঁজুন',
			search_placeholder: 'কক্সবাজার, সাজেক, সুন্দরবন বা ইউনেস্কো খুঁজুন...',
			hero_search_btn: 'খুঁজুন',
			stat_places: 'নির্বাচিত গন্তব্য',
			stat_districts: 'টি জেলা যুক্ত',
			stat_divisions: 'টি বিভাগ',
			read_guide_arrow: 'বিস্তারিত গাইড পড়ুন →',
			read_guide_short: 'গাইড পড়ুন →',
			calc_eyebrow: '৬৪ জেলার দূরত্ব ম্যাট্রিক্স',
			calc_title: 'দূরত্ব ও ভ্রমণ সময় ক্যালকুলেটর',
			calc_lead: 'বাংলাদেশের ৬৪টি জেলার যেকোনো একটি শুরুর জেলা এবং পছন্দের গন্তব্য বেছে নিয়ে সড়ক দূরত্ব, সম্ভাব্য সময় এবং বাস-ট্রেন রুট দেখে নিন।',
			calc_origin_label: 'শুরুর জেলা (৬৪ জেলা)',
			calc_dest_label: 'গন্তব্য স্থান',
			calc_open_guide: 'পূর্ণাঙ্গ গন্তব্য গাইড খুলুন →',
			calc_road_distance: 'সড়ক দূরত্ব',
			calc_drive_time: 'আনুমানিক ভ্রমণ সময়',
			nearest_hint: 'যেকোনো কার্ডে ক্লিক করে পূর্ণ গাইড দেখুন',
			dest_eyebrow: 'ভ্রমণ আর্কাইভ',
			dest_title: 'বাংলাদেশের নির্বাচিত গন্তব্যসমূহ',
			dest_lead: '৮টি প্রশাসনিক বিভাগ অথবা প্রকৃতি ও ঐতিহ্যের ধরন অনুযায়ী ফিল্টার করে প্রতিটি গন্তব্যের যাতায়াত, ইতিহাস ও বাজেট দেখুন।',
			filter_search_placeholder: 'নাম, জেলা বা বিশেষত্ব দিয়ে খুঁজুন...',
			filter_reset: 'ফিল্টার মুছুন',
			filter_division_label: 'বিভাগ',
			filter_category_label: 'ধরন',
			show_all_destinations: 'সকল ১৮টি গন্তব্য দেখুন',
			notes_eyebrow: 'ভ্রমণ পদ্ধতি',
			notes_title: 'বাস্তবসম্মত বাংলাদেশ ভ্রমণের জন্য নির্মিত',
			notes_lead: 'প্রতিটি গন্তব্যের তথ্যে ঐতিহাসিক পটভূমির পাশাপাশি নির্ভরযোগ্য সড়ক দূরত্ব, বাস-ট্রেন অপারেটর ও দিনভিত্তিক সূচি যুক্ত রয়েছে।',
			note_1_title: '৬৪ জেলার দূরত্ব ম্যাট্রিক্স',
			note_1_body: 'আটটি বিভাগের প্রতিটি জেলা সদর থেকে গন্তব্যের সড়ক দূরত্ব ও সময় দেওয়া আছে—যা একদিনের ট্রিপ নাকি রাতের বাস বেছে নেবেন তা বুঝতে সাহায্য করবে।',
			note_2_title: 'স্বচ্ছ বাজেট ক্যালকুলেটর',
			note_2_body: 'সাশ্রয়ী, স্ট্যান্ডার্ড ও বিলাসবহুল মানের ওপর ভিত্তি করে ১ থেকে ১৫ জন ভ্রমণকারীর জনপ্রতি ও মোট খরচ তাৎক্ষণিকভাবে হিসাব করুন।',
			note_3_title: 'প্রিন্ট-উপযোগী দিনভিত্তিক সূচি',
			note_3_body: 'যেকোনো গন্তব্যের গাইড খুলে ১ থেকে ৩ দিনের ভ্রমণ পরিকল্পনা দেখুন এবং বাংলা বা ইংরেজিতে পিডিএফ হিসেবে সংরক্ষণ বা প্রিন্ট করুন।',
			modal_back: '← গন্তব্যসমূহে ফিরুন',
			print_itinerary: 'ইটিনারারি প্রিন্ট / সেভ করুন',
			best_time_label: 'ভ্রমণের সেরা সময়:',
			trip_ticket_badge: 'ট্রিপ টিকেট',
			ticket_location: 'বিভাগ / জেলা',
			ticket_origin: 'যাত্রা শুরুর জেলা',
			ticket_distance: 'সড়ক দূরত্ব',
			ticket_duration: 'সম্ভাব্য সময়',
			ticket_starting_budget: 'সর্বনিম্ন বাজেট',
			what_is_special_title: 'কী আছে বিশেষ',
			why_special_title: 'কেন অনন্য',
			history_title: 'ঐতিহাসিক পটভূমি',
			how_to_go_title: 'কীভাবে যাবেন',
			tab_bus: 'বাস রুট',
			tab_train: 'ট্রেন রুট',
			cost_estimator_title: 'ভ্রমণ খরচ ক্যালকুলেটর',
			currency_bdt: 'সকল হিসাব টাকায় (৳)',
			est_days_label: 'ভ্রমণের সময়কাল',
			est_style_label: 'ভ্রমণের ধরন',
			est_travelers_label: 'ভ্রমণকারীর সংখ্যা (১–১৫ জন)',
			style_budget: 'সাশ্রয়ী',
			style_standard: 'স্ট্যান্ডার্ড',
			style_luxury: 'বিলাসবহুল',
			est_per_person: 'জনপ্রতি খরচ',
			itinerary_title: 'দিনভিত্তিক ভ্রমণ পরিকল্পনা',
			footer_desc: 'বাংলাদেশের ভ্রমণ ও ঐতিহ্যের একটি পরিচ্ছন্ন তথ্যসংগ্রহ—দেশের ৬৪টি জেলাকে সমুদ্র, হাওর, পাহাড় ও প্রাচীন ঐতিহ্যের সঙ্গে যুক্ত করছে।',
			footer_explore_heading: 'অন্বেষণ',
			footer_divisions_heading: 'বিভাগসমূহ',
			footer_edition_heading: 'সংস্করণ তথ্য',
			footer_meta_1: '১৮টি নির্বাচিত প্রকৃতি ও ঐতিহ্য গাইড',
			footer_meta_2: '৬৪ জেলার সড়ক দূরত্ব ম্যাট্রিক্স',
			footer_meta_3: 'লাইট এডিটোরিয়াল সংস্করণ · অফলাইন প্রস্তুত',
			footer_copy: '© ২০২৬ পথিক (POTHIK) — বাংলাদেশ ভ্রমণ ও ঐতিহ্য প্ল্যাটফর্ম। নির্মাণে সাহল আহমেদ।',
			back_to_top: 'উপরে ফিরুন ↑',
			div_Dhaka: 'ঢাকা',
			div_Chattogram: 'চট্টগ্রাম',
			div_Sylhet: 'সিলেট',
			div_Khulna: 'খুলনা'
		}
	};

	const SPOTLIGHT_SLUGS = [
		'coxs-bazar',
		'sajek-valley',
		'sundarbans',
		'sixty-dome-mosque',
		'tanguar-haor'
	];

	/* ======================================================================
	   2. Application State
	   ====================================================================== */

	const state = {
		lang: getSavedLang(),
		places: [],
		districts: [],
		distanceMatrix: {},
		themeUrl: '',
		search: '',
		division: 'all',
		categoryGroup: 'all',
		originDistrict: 'Dhaka',
		calcDestination: 'coxs-bazar',
		spotlightIndex: 0,
		activePlaceSlug: null,
		activeRouteTab: 'bus',
		estDays: 2,
		estStyle: 'standard',
		estTravelers: 2
	};

	function getSavedLang() {
		try {
			const saved = localStorage.getItem('pothik_lang');
			return saved === 'bn' ? 'bn' : 'en';
		} catch (e) {
			return 'en';
		}
	}

	function saveLang(lang) {
		try {
			localStorage.setItem('pothik_lang', lang);
		} catch (e) {}
	}

	/* ======================================================================
	   3. Formatting & Lookup Helpers
	   ====================================================================== */

	const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

	function toBanglaDigits(str) {
		return String(str).replace(/\d/g, function (d) {
			return BN_DIGITS[Number(d)];
		});
	}

	function fmtNum(val) {
		const s = String(val);
		return state.lang === 'bn' ? toBanglaDigits(s) : s;
	}

	function fmtBdt(amount) {
		const rounded = Math.round(Number(amount) || 0);
		const formatted = rounded.toLocaleString('en-IN');
		return '৳' + fmtNum(formatted);
	}

	function getImageUrl(place) {
		if (!place || !place.image_file) return '';
		const base = state.themeUrl ? state.themeUrl.replace(/\/+$/, '') : '.';
		return base + '/assets/' + place.image_file.replace(/^\/+/, '');
	}

	function getPlaceBySlug(slug) {
		return state.places.find(function (p) {
			return p.slug === slug;
		}) || null;
	}

	function getDistrictByName(nameEn) {
		return state.districts.find(function (d) {
			return d.name_en === nameEn;
		}) || null;
	}

	function getDistanceInfo(originNameEn, destSlug) {
		const row = state.distanceMatrix && state.distanceMatrix[originNameEn];
		if (!row || !row.distances_km || !row.distances_km[destSlug]) {
			return { road_km: 0, est_drive_hours: 0 };
		}
		return row.distances_km[destSlug];
	}

	function formatDuration(hours) {
		const h = Number(hours) || 0;
		const wholeHours = Math.floor(h);
		const mins = Math.round((h - wholeHours) * 60);
		if (state.lang === 'bn') {
			if (mins === 0) {
				return fmtNum(wholeHours) + ' ঘণ্টা';
			}
			return fmtNum(wholeHours) + ' ঘণ্টা ' + fmtNum(mins) + ' মি.';
		}
		if (mins === 0) {
			return wholeHours + ' hrs';
		}
		return wholeHours + 'h ' + mins + 'm';
	}

	function formatDistanceKm(km) {
		const num = Number(km) || 0;
		const text = num % 1 === 0 ? String(num) : num.toFixed(1);
		return state.lang === 'bn' ? fmtNum(text) + ' কিমি' : text + ' km';
	}

	function getCategoryLabel(categoryEn) {
		if (state.lang === 'bn') {
			return CATEGORY_BN[categoryEn] || categoryEn;
		}
		return categoryEn;
	}

	function getDivisionLabel(divEn) {
		const entry = DIVISION_MAP[divEn];
		if (!entry) return divEn;
		return state.lang === 'bn' ? entry.bn : entry.en;
	}

	function getDistrictLabel(dist) {
		if (!dist) return '';
		return state.lang === 'bn' ? dist.name_bn : dist.name_en;
	}

	function getPlaceName(place) {
		return state.lang === 'bn' ? place.name_bn : place.name_en;
	}

	function getPlaceDistrict(place) {
		return state.lang === 'bn' ? place.district_bn : place.district_en;
	}

	function getPlaceDivision(place) {
		return state.lang === 'bn' ? place.division_bn : place.division_en;
	}

	function getStartingBudget(place) {
		if (!place.cost_packages || !place.cost_packages.length) return 0;
		return Math.min.apply(
			null,
			place.cost_packages.map(function (c) {
				return Number(c.budget_bdt) || 0;
			})
		);
	}

	/* ======================================================================
	   4. DOM Element Cache
	   ====================================================================== */

	const dom = {};

	function cacheDom() {
		dom.langButtons = document.querySelectorAll('[data-lang-btn]');
		dom.i18nNodes = document.querySelectorAll('[data-i18n]');
		dom.i18nPlaceholders = document.querySelectorAll('[data-i18n-placeholder]');
		dom.menuToggle = document.getElementById('mobile-menu-toggle');
		dom.primaryNav = document.getElementById('primary-nav');

		dom.heroSearchForm = document.getElementById('hero-search-form');
		dom.heroSearchInput = document.getElementById('hero-search-input');
		dom.statPlaces = document.getElementById('stat-places-count');
		dom.statDistricts = document.getElementById('stat-districts-count');
		dom.statDivisions = document.getElementById('stat-divisions-count');

		dom.spotlightImg = document.getElementById('spotlight-img');
		dom.spotlightLocation = document.getElementById('spotlight-location');
		dom.spotlightSeason = document.getElementById('spotlight-season');
		dom.spotlightTitle = document.getElementById('spotlight-title');
		dom.spotlightExcerpt = document.getElementById('spotlight-excerpt');
		dom.spotlightCounter = document.getElementById('spotlight-counter');
		dom.spotlightPrev = document.getElementById('spotlight-prev');
		dom.spotlightNext = document.getElementById('spotlight-next');
		dom.spotlightOpen = document.getElementById('spotlight-open-btn');

		dom.calcOrigin = document.getElementById('calc-origin');
		dom.calcDest = document.getElementById('calc-destination');
		dom.calcOpenGuide = document.getElementById('calc-open-guide');
		dom.calcKm = document.getElementById('calc-km-value');
		dom.calcHours = document.getElementById('calc-hours-value');
		dom.calcPaceBadge = document.getElementById('calc-pace-badge');
		dom.calcCorridor = document.getElementById('calc-corridor-label');
		dom.calcAdvice = document.getElementById('calc-route-advice');
		dom.calcBus = document.getElementById('calc-bus-summary');
		dom.calcTrain = document.getElementById('calc-train-summary');
		dom.nearestHeading = document.getElementById('nearest-heading');
		dom.nearestGrid = document.getElementById('nearest-grid');

		dom.filterSearchInput = document.getElementById('filter-search-input');
		dom.filterResetBtn = document.getElementById('filter-reset-btn');
		dom.divisionPills = document.getElementById('division-pills');
		dom.categoryPills = document.getElementById('category-pills');
		dom.resultsCount = document.getElementById('results-count');
		dom.placesGrid = document.getElementById('places-grid');
		dom.placesEmpty = document.getElementById('places-empty');
		dom.emptyTitle = document.getElementById('empty-title');
		dom.emptyDesc = document.getElementById('empty-desc');
		dom.emptyResetBtn = document.getElementById('empty-reset-btn');

		dom.footerDivButtons = document.querySelectorAll('[data-footer-division]');
		dom.backToTop = document.getElementById('back-to-top');

		dom.modal = document.getElementById('place-modal');
		dom.modalDialog = document.getElementById('modal-dialog');
		dom.modalCloseTriggers = document.querySelectorAll('[data-modal-close]');
		dom.modalPrintBtns = [
			document.getElementById('modal-print-btn'),
			document.getElementById('modal-print-btn-bottom')
		].filter(Boolean);
		dom.modalDivDist = document.getElementById('modal-division-district');
		dom.modalCategory = document.getElementById('modal-category');
		dom.modalTitle = document.getElementById('modal-place-title');
		dom.modalBestTime = document.getElementById('modal-best-time');
		dom.modalCoverImg = document.getElementById('modal-cover-img');
		dom.ticketLoc = document.getElementById('ticket-location-val');
		dom.modalOriginSelect = document.getElementById('modal-origin-select');
		dom.ticketOriginPrint = document.getElementById('ticket-origin-print');
		dom.ticketDist = document.getElementById('ticket-distance-val');
		dom.ticketDur = document.getElementById('ticket-duration-val');
		dom.ticketBudget = document.getElementById('ticket-budget-val');
		dom.modalWhatSpecial = document.getElementById('modal-what-special');
		dom.modalWhySpecial = document.getElementById('modal-why-special');
		dom.modalHistory = document.getElementById('modal-history');

		dom.tabBus = document.getElementById('tab-btn-bus');
		dom.tabTrain = document.getElementById('tab-btn-train');
		dom.panelBus = document.getElementById('route-panel-bus');
		dom.panelTrain = document.getElementById('route-panel-train');
		dom.modalRouteBus = document.getElementById('modal-route-bus');
		dom.modalRouteTrain = document.getElementById('modal-route-train');
		dom.printRouteBus = document.getElementById('print-route-bus');
		dom.printRouteTrain = document.getElementById('print-route-train');

		dom.estDaysButtons = document.querySelectorAll('[data-est-days]');
		dom.estStyleButtons = document.querySelectorAll('[data-est-style]');
		dom.rateBudget = document.getElementById('rate-budget-val');
		dom.rateStandard = document.getElementById('rate-standard-val');
		dom.rateLuxury = document.getElementById('rate-luxury-val');
		dom.estMinus = document.getElementById('est-travelers-minus');
		dom.estPlus = document.getElementById('est-travelers-plus');
		dom.estTravelersDisplay = document.getElementById('est-travelers-display');
		dom.estRange = document.getElementById('est-travelers-range');
		dom.estPerPerson = document.getElementById('est-per-person-val');
		dom.estTotalLabel = document.getElementById('est-total-label');
		dom.estTotalVal = document.getElementById('est-total-val');
		dom.estPkgNote = document.getElementById('est-package-note');
		dom.estScaledNote = document.getElementById('est-scaled-note');
		dom.modalItinerary = document.getElementById('modal-itinerary-list');
	}

	/* ======================================================================
	   5. Rendering: Language & Static Copy
	   ====================================================================== */

	function applyLanguage(lang) {
		state.lang = lang === 'bn' ? 'bn' : 'en';
		saveLang(state.lang);

		document.documentElement.setAttribute('data-lang', state.lang);
		document.documentElement.setAttribute('lang', state.lang === 'bn' ? 'bn' : 'en');

		dom.langButtons.forEach(function (btn) {
			const active = btn.getAttribute('data-lang-btn') === state.lang;
			btn.classList.toggle('is-active', active);
			btn.setAttribute('aria-pressed', active ? 'true' : 'false');
		});

		const dict = I18N[state.lang];
		dom.i18nNodes.forEach(function (el) {
			const key = el.getAttribute('data-i18n');
			if (dict[key]) {
				el.textContent = dict[key];
			}
		});

		dom.i18nPlaceholders.forEach(function (el) {
			const key = el.getAttribute('data-i18n-placeholder');
			if (dict[key]) {
				el.setAttribute('placeholder', dict[key]);
			}
		});

		if (dom.statPlaces) dom.statPlaces.textContent = fmtNum(state.places.length);
		if (dom.statDistricts) dom.statDistricts.textContent = fmtNum(state.districts.length);
		if (dom.statDivisions) dom.statDivisions.textContent = fmtNum(8);

		populateSelects();
		renderSpotlight();
		renderCalculator();
		renderFilterPills();
		renderPlacesGrid();

		if (state.activePlaceSlug) {
			renderModalContent();
		}
	}

	/* ======================================================================
	   6. Rendering: Hero Spotlight
	   ====================================================================== */

	function getSpotlightPlaces() {
		const matched = SPOTLIGHT_SLUGS
			.map(getPlaceBySlug)
			.filter(Boolean);
		return matched.length ? matched : state.places.slice(0, 5);
	}

	function renderSpotlight() {
		const items = getSpotlightPlaces();
		if (!items.length) return;

		const idx = ((state.spotlightIndex % items.length) + items.length) % items.length;
		state.spotlightIndex = idx;
		const place = items[idx];

		if (dom.spotlightImg) {
			dom.spotlightImg.src = getImageUrl(place);
			dom.spotlightImg.alt = getPlaceName(place);
		}
		if (dom.spotlightLocation) {
			dom.spotlightLocation.textContent = getPlaceDivision(place) + ' · ' + getPlaceDistrict(place);
		}
		if (dom.spotlightSeason) {
			dom.spotlightSeason.textContent = state.lang === 'bn' ? place.best_time_bn : place.best_time_en;
		}
		if (dom.spotlightTitle) {
			dom.spotlightTitle.textContent = getPlaceName(place);
		}
		if (dom.spotlightExcerpt) {
			dom.spotlightExcerpt.textContent = state.lang === 'bn' ? place.what_is_special_bn : place.what_is_special_en;
		}
		if (dom.spotlightCounter) {
			const cur = String(idx + 1).padStart(2, '0');
			const tot = String(items.length).padStart(2, '0');
			dom.spotlightCounter.textContent = fmtNum(cur) + ' / ' + fmtNum(tot);
		}
	}

	/* ======================================================================
	   7. Rendering: 64-District Calculator & Select Dropdowns
	   ====================================================================== */

	function buildDistrictOptions(selectEl, selectedValue) {
		if (!selectEl) return;
		selectEl.innerHTML = '';

		// Group all 64 districts cleanly by the 8 administrative divisions.
		const divOrder = ['Dhaka', 'Chattogram', 'Sylhet', 'Khulna', 'Rajshahi', 'Rangpur', 'Barishal', 'Mymensingh'];
		divOrder.forEach(function (divEn) {
			const groupDistricts = state.districts
				.filter(function (d) {
					return d.division === divEn;
				})
				.sort(function (a, b) {
					return getDistrictLabel(a).localeCompare(getDistrictLabel(b));
				});

			if (!groupDistricts.length) return;

			const optgroup = document.createElement('optgroup');
			optgroup.label = getDivisionLabel(divEn);

			groupDistricts.forEach(function (dist) {
				const opt = document.createElement('option');
				opt.value = dist.name_en;
				opt.textContent = getDistrictLabel(dist);
				if (dist.name_en === selectedValue) {
					opt.selected = true;
				}
				optgroup.appendChild(opt);
			});

			selectEl.appendChild(optgroup);
		});
	}

	function populateSelects() {
		buildDistrictOptions(dom.calcOrigin, state.originDistrict);
		buildDistrictOptions(dom.modalOriginSelect, state.originDistrict);

		if (dom.calcDest) {
			dom.calcDest.innerHTML = '';
			state.places.forEach(function (place) {
				const opt = document.createElement('option');
				opt.value = place.slug;
				opt.textContent = getPlaceName(place) + ' (' + getPlaceDistrict(place) + ')';
				if (place.slug === state.calcDestination) {
					opt.selected = true;
				}
				dom.calcDest.appendChild(opt);
			});
		}
	}

	function getRoutePaceGuidance(km, originDist, place) {
		const isDhaka = originDist && originDist.name_en === 'Dhaka';
		const origName = originDist ? getDistrictLabel(originDist) : '';
		const destName = getPlaceName(place);

		let badge = '';
		let advice = '';

		if (km <= 90) {
			badge = state.lang === 'bn' ? 'সহজ দিনভ্রমণ (Day Trip)' : 'Easy Same-Day Trip';
			advice = state.lang === 'bn'
				? `${origName} থেকে ${destName} মাত্র ${formatDistanceKm(km)} দূরত্বে। সকালে রওনা দিয়ে সারাদিন ঘুরে সন্ধ্যার আগেই ফিরে আসা সম্ভব।`
				: `${destName} is just ${formatDistanceKm(km)} from ${origName}—ideal for an early-morning departure and comfortable same-day return.`;
		} else if (km <= 220) {
			badge = state.lang === 'bn' ? 'আধা-দিনের হাইওয়ে / ট্রেন যাত্রা' : 'Half-Day Highway or Rail';
			advice = state.lang === 'bn'
				? `${origName} থেকে ${destName} (${formatDistanceKm(km)}) পৌঁছাতে প্রায় ${formatDuration(getDistanceInfo(originDist.name_en, place.slug).est_drive_hours)} লাগে। অন্তত ১ রাত থাকার পরিকল্পনা করলে ভ্রমণ আরামদায়ক হবে।`
				: `At ${formatDistanceKm(km)} from ${origName}, expect a half-day road or rail journey. Planning at least a 1-night stay keeps the pace relaxed.`;
		} else {
			badge = state.lang === 'bn' ? 'নাইট কোচ বা আন্তঃনগর ট্রেন উপযোগী' : 'Overnight Coach or Intercity Rail';
			advice = state.lang === 'bn'
				? `${origName} থেকে ${destName} দীর্ঘ ${formatDistanceKm(km)} পথ। রাতের এসি/নন-এসি কোচ বা আন্তঃনগর ট্রেনে যাত্রা করে ২–৩ দিনের ট্রিপ সাজানো সবচেয়ে কার্যকর।`
				: `At ${formatDistanceKm(km)} from ${origName}, an overnight AC coach or intercity rail departure paired with a 2–3 day stay is the smartest option.`;
		}

		if (!isDhaka) {
			advice += state.lang === 'bn'
				? ' নিচে ঢাকা করিডোরভিত্তিক প্রধান বাস ও ট্রেন তথ্য দেওয়া হলো—নিজ জেলা থেকে নিকটস্থ আঞ্চলিক ট্রানজিট হাব ব্যবহার করতে পারেন।'
				: ' National bus and train options below reference primary corridors; connect via your nearest regional highway or rail junction.';
		}

		return { badge: badge, advice: advice };
	}

	function renderCalculator() {
		const originDist = getDistrictByName(state.originDistrict) || state.districts[0];
		const place = getPlaceBySlug(state.calcDestination) || state.places[0];
		if (!originDist || !place) return;

		const distInfo = getDistanceInfo(originDist.name_en, place.slug);
		const guidance = getRoutePaceGuidance(distInfo.road_km, originDist, place);

		if (dom.calcKm) dom.calcKm.textContent = formatDistanceKm(distInfo.road_km);
		if (dom.calcHours) dom.calcHours.textContent = formatDuration(distInfo.est_drive_hours);
		if (dom.calcPaceBadge) dom.calcPaceBadge.textContent = guidance.badge;
		if (dom.calcCorridor) {
			dom.calcCorridor.textContent = getDistrictLabel(originDist) + ' → ' + getPlaceName(place);
		}
		if (dom.calcAdvice) dom.calcAdvice.textContent = guidance.advice;
		if (dom.calcBus) dom.calcBus.textContent = state.lang === 'bn' ? place.routes.bus_bn : place.routes.bus_en;
		if (dom.calcTrain) dom.calcTrain.textContent = state.lang === 'bn' ? place.routes.train_bn : place.routes.train_en;

		renderNearestFromOrigin(originDist);
	}

	function renderNearestFromOrigin(originDist) {
		if (!dom.nearestGrid || !originDist) return;

		if (dom.nearestHeading) {
			dom.nearestHeading.textContent = state.lang === 'bn'
				? getDistrictLabel(originDist) + ' থেকে সবচেয়ে কাছের ৩টি গন্তব্য'
				: 'Closest destinations from ' + getDistrictLabel(originDist);
		}

		const sorted = state.places
			.map(function (p) {
				return {
					place: p,
					dist: getDistanceInfo(originDist.name_en, p.slug)
				};
			})
			.sort(function (a, b) {
				return a.dist.road_km - b.dist.road_km;
			})
			.slice(0, 3);

		dom.nearestGrid.innerHTML = '';
		sorted.forEach(function (item) {
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'pothik-nearest-card';
			btn.addEventListener('click', function () {
				openPlaceModal(item.place.slug);
			});

			const img = document.createElement('img');
			img.className = 'pothik-nearest-card__thumb';
			img.src = getImageUrl(item.place);
			img.alt = getPlaceName(item.place);
			img.loading = 'lazy';

			const body = document.createElement('span');
			body.className = 'pothik-nearest-card__body';

			const name = document.createElement('span');
			name.className = 'pothik-nearest-card__name';
			name.textContent = getPlaceName(item.place);

			const meta = document.createElement('span');
			meta.className = 'pothik-nearest-card__meta';
			meta.textContent = formatDistanceKm(item.dist.road_km) + ' · ' + formatDuration(item.dist.est_drive_hours);

			body.appendChild(name);
			body.appendChild(meta);
			btn.appendChild(img);
			btn.appendChild(body);
			dom.nearestGrid.appendChild(btn);
		});
	}

	/* ======================================================================
	   8. Rendering: Smart Filter Bar & Destination Grid
	   ====================================================================== */

	function matchesCategoryGroup(place, groupId) {
		if (groupId === 'all') return true;
		const grp = CATEGORY_GROUPS.find(function (g) {
			return g.id === groupId;
		});
		if (!grp || !grp.matches) return true;
		return grp.matches.indexOf(place.category) !== -1;
	}

	function matchesSearch(place, query) {
		if (!query) return true;
		const q = query.trim().toLowerCase();
		if (!q) return true;

		const haystack = [
			place.name_en,
			place.name_bn,
			place.district_en,
			place.district_bn,
			place.division_en,
			place.division_bn,
			place.category,
			CATEGORY_BN[place.category] || '',
			place.what_is_special_en,
			place.what_is_special_bn
		]
			.join(' ')
			.toLowerCase();

		return haystack.indexOf(q) !== -1;
	}

	function getFilteredPlaces() {
		return state.places.filter(function (place) {
			if (state.division !== 'all' && place.division_en !== state.division) {
				return false;
			}
			if (!matchesCategoryGroup(place, state.categoryGroup)) {
				return false;
			}
			if (!matchesSearch(place, state.search)) {
				return false;
			}
			return true;
		});
	}

	function renderFilterPills() {
		if (dom.divisionPills) {
			dom.divisionPills.innerHTML = '';
			DIVISIONS.forEach(function (div) {
				const count = div.id === 'all'
					? state.places.length
					: state.places.filter(function (p) {
						return p.division_en === div.id;
					}).length;

				const btn = document.createElement('button');
				btn.type = 'button';
				btn.className = 'pothik-pill' + (state.division === div.id ? ' is-active' : '');
				btn.setAttribute('aria-pressed', state.division === div.id ? 'true' : 'false');

				const label = document.createElement('span');
				label.textContent = state.lang === 'bn' ? div.bn : div.en;

				const badge = document.createElement('span');
				badge.className = 'pothik-pill__count';
				badge.textContent = fmtNum(count);

				btn.appendChild(label);
				btn.appendChild(badge);

				btn.addEventListener('click', function () {
					state.division = div.id;
					renderFilterPills();
					renderPlacesGrid();
				});

				dom.divisionPills.appendChild(btn);
			});
		}

		if (dom.categoryPills) {
			dom.categoryPills.innerHTML = '';
			CATEGORY_GROUPS.forEach(function (grp) {
				const count = state.places.filter(function (p) {
					return matchesCategoryGroup(p, grp.id);
				}).length;

				const btn = document.createElement('button');
				btn.type = 'button';
				btn.className = 'pothik-pill' + (state.categoryGroup === grp.id ? ' is-active' : '');
				btn.setAttribute('aria-pressed', state.categoryGroup === grp.id ? 'true' : 'false');

				const label = document.createElement('span');
				label.textContent = state.lang === 'bn' ? grp.bn : grp.en;

				const badge = document.createElement('span');
				badge.className = 'pothik-pill__count';
				badge.textContent = fmtNum(count);

				btn.appendChild(label);
				btn.appendChild(badge);

				btn.addEventListener('click', function () {
					state.categoryGroup = grp.id;
					renderFilterPills();
					renderPlacesGrid();
				});

				dom.categoryPills.appendChild(btn);
			});
		}
	}

	function renderPlacesGrid() {
		if (!dom.placesGrid) return;

		const filtered = getFilteredPlaces();
		const hasActiveFilter = state.division !== 'all' || state.categoryGroup !== 'all' || state.search.trim() !== '';

		if (dom.filterResetBtn) {
			dom.filterResetBtn.hidden = !hasActiveFilter;
		}

		if (dom.resultsCount) {
			dom.resultsCount.textContent = state.lang === 'bn'
				? fmtNum(state.places.length) + 'টির মধ্যে ' + fmtNum(filtered.length) + 'টি গন্তব্য দেখানো হচ্ছে'
				: 'Showing ' + filtered.length + ' of ' + state.places.length + ' destinations';
		}

		dom.placesGrid.innerHTML = '';

		if (!filtered.length) {
			dom.placesGrid.hidden = true;
			if (dom.placesEmpty) {
				dom.placesEmpty.hidden = false;
				if (state.division === 'Mymensingh') {
					dom.emptyTitle.textContent = state.lang === 'bn'
						? 'ময়মনসিংহ বিভাগে এখনো কোনো গাইড যুক্ত হয়নি'
						: 'No curated guides in Mymensingh division yet';
					dom.emptyDesc.textContent = state.lang === 'bn'
						? 'বর্তমান সংস্করণে নিকটবর্তী নিকলী হাওর (ঢাকা বিভাগ) ও টাঙ্গুয়ার হাওর (সিলেট বিভাগ) অন্তর্ভুক্ত রয়েছে। অন্য বিভাগ বা সকল গন্তব্য দেখতে রিসেট করুন।'
						: 'This edition features nearby Nikli Haor (Dhaka division) and Tanguar Haor (Sylhet division). Reset filters to browse all 18 destinations.';
				} else {
					dom.emptyTitle.textContent = state.lang === 'bn'
						? 'এই ফিল্টারের সাথে কোনো গন্তব্য মেলেনি'
						: 'No destinations match this filter';
					dom.emptyDesc.textContent = state.lang === 'bn'
						? 'অনুসন্ধান শব্দ পরিবর্তন করুন অথবা সব বিভাগ ও ধরন দেখতে ফিল্টার মুছুন।'
						: 'Try adjusting your search keywords or clear active division and category filters.';
				}
			}
			return;
		}

		dom.placesGrid.hidden = false;
		if (dom.placesEmpty) dom.placesEmpty.hidden = true;

		const originDist = getDistrictByName(state.originDistrict) || state.districts[0];
		const originLabel = originDist ? getDistrictLabel(originDist) : '';

		filtered.forEach(function (place) {
			const card = document.createElement('article');
			card.className = 'pothik-place-card';
			card.tabIndex = 0;
			card.setAttribute('role', 'button');
			card.setAttribute('aria-label', getPlaceName(place));

			card.addEventListener('click', function () {
				openPlaceModal(place.slug);
			});
			card.addEventListener('keydown', function (e) {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					openPlaceModal(place.slug);
				}
			});

			const media = document.createElement('div');
			media.className = 'pothik-place-card__media';
			const img = document.createElement('img');
			img.src = getImageUrl(place);
			img.alt = getPlaceName(place);
			img.loading = 'lazy';
			media.appendChild(img);

			const body = document.createElement('div');
			body.className = 'pothik-place-card__body';

			const meta = document.createElement('div');
			meta.className = 'pothik-place-card__meta';

			const divEl = document.createElement('span');
			divEl.className = 'pothik-place-card__division';
			divEl.textContent = getPlaceDivision(place) + ' · ' + getPlaceDistrict(place);

			const catEl = document.createElement('span');
			catEl.className = 'pothik-place-card__category';
			catEl.textContent = getCategoryLabel(place.category);

			meta.appendChild(divEl);
			meta.appendChild(catEl);

			const title = document.createElement('h3');
			title.className = 'pothik-place-card__title';
			title.textContent = getPlaceName(place);

			const excerpt = document.createElement('p');
			excerpt.className = 'pothik-place-card__excerpt';
			excerpt.textContent = state.lang === 'bn' ? place.what_is_special_bn : place.what_is_special_en;

			const footer = document.createElement('div');
			footer.className = 'pothik-place-card__footer';

			const distInfo = originDist ? getDistanceInfo(originDist.name_en, place.slug) : { road_km: 0, est_drive_hours: 0 };
			const distEl = document.createElement('span');
			distEl.className = 'pothik-place-card__dist';
			distEl.textContent = state.lang === 'bn'
				? originLabel + ' থেকে ' + formatDistanceKm(distInfo.road_km)
				: formatDistanceKm(distInfo.road_km) + ' from ' + originLabel;

			const cta = document.createElement('span');
			cta.className = 'pothik-place-card__cta';
			cta.textContent = I18N[state.lang].read_guide_short;

			footer.appendChild(distEl);
			footer.appendChild(cta);

			body.appendChild(meta);
			body.appendChild(title);
			body.appendChild(excerpt);
			body.appendChild(footer);

			card.appendChild(media);
			card.appendChild(body);
			dom.placesGrid.appendChild(card);
		});
	}

	/* ======================================================================
	   9. Destination Guide Modal, Cost Estimator & Printable Itinerary
	   ====================================================================== */

	function openPlaceModal(slug) {
		const place = getPlaceBySlug(slug);
		if (!place || !dom.modal) return;

		state.activePlaceSlug = slug;

		// Default estimator days to place's first listed package if available (within 1-3).
		if (place.cost_packages && place.cost_packages.length) {
			const firstDays = Number(place.cost_packages[0].days);
			state.estDays = firstDays >= 1 && firstDays <= 3 ? firstDays : 2;
		} else {
			state.estDays = 2;
		}
		state.activeRouteTab = 'bus';

		renderModalContent();

		dom.modal.hidden = false;
		document.body.style.overflow = 'hidden';
		dom.modal.scrollTop = 0;

		try {
			history.replaceState(null, '', '#guide/' + encodeURIComponent(slug));
		} catch (e) {}

		const backBtn = document.getElementById('modal-back-btn');
		if (backBtn) backBtn.focus();
	}

	function closePlaceModal() {
		if (!dom.modal || dom.modal.hidden) return;
		dom.modal.hidden = true;
		document.body.style.overflow = '';
		state.activePlaceSlug = null;

		try {
			if (window.location.hash && window.location.hash.indexOf('#guide/') === 0) {
				history.replaceState(null, '', window.location.pathname + window.location.search);
			}
		} catch (e) {}
	}

	function getCostEstimate(place, days, style, travelers) {
		const packages = place.cost_packages || [];
		if (!packages.length) {
			return { perPerson: 0, total: 0, note: '', isScaled: false, baseDays: days, baseCost: 0 };
		}

		const styleKey = style + '_bdt';
		const exact = packages.find(function (c) {
			return Number(c.days) === Number(days);
		});

		if (exact) {
			const perPerson = Number(exact[styleKey]) || 0;
			return {
				perPerson: perPerson,
				total: perPerson * travelers,
				note: state.lang === 'bn' ? exact.note_bn : exact.note_en,
				isScaled: false,
				baseDays: exact.days,
				baseCost: perPerson
			};
		}

		// Scale transparently from the closest package when 1/2/3 days isn't listed directly.
		const sorted = packages.slice().sort(function (a, b) {
			return Math.abs(a.days - days) - Math.abs(b.days - days);
		});
		const base = sorted[0];
		const baseVal = Number(base[styleKey]) || 0;
		const scaled = Math.max(500, Math.round((baseVal * (days / base.days)) / 50) * 50);

		return {
			perPerson: scaled,
			total: scaled * travelers,
			note: state.lang === 'bn' ? base.note_bn : base.note_en,
			isScaled: true,
			baseDays: base.days,
			baseCost: baseVal
		};
	}

	function renderModalEstimator(place) {
		const dayButtons = dom.estDaysButtons;
		dayButtons.forEach(function (btn) {
			const d = Number(btn.getAttribute('data-est-days'));
			btn.classList.toggle('is-active', d === state.estDays);
			if (state.lang === 'bn') {
				btn.textContent = fmtNum(d) + ' দিন';
			} else {
				btn.textContent = d + (d === 1 ? ' Day' : ' Days');
			}
		});

		const budgetEst = getCostEstimate(place, state.estDays, 'budget', 1);
		const stdEst = getCostEstimate(place, state.estDays, 'standard', 1);
		const luxEst = getCostEstimate(place, state.estDays, 'luxury', 1);

		if (dom.rateBudget) dom.rateBudget.textContent = fmtBdt(budgetEst.perPerson);
		if (dom.rateStandard) dom.rateStandard.textContent = fmtBdt(stdEst.perPerson);
		if (dom.rateLuxury) dom.rateLuxury.textContent = fmtBdt(luxEst.perPerson);

		dom.estStyleButtons.forEach(function (btn) {
			const s = btn.getAttribute('data-est-style');
			btn.classList.toggle('is-active', s === state.estStyle);
		});

		if (dom.estTravelersDisplay) {
			dom.estTravelersDisplay.textContent = fmtNum(state.estTravelers);
		}
		if (dom.estRange) {
			dom.estRange.value = String(state.estTravelers);
		}

		const activeEst = getCostEstimate(place, state.estDays, state.estStyle, state.estTravelers);

		if (dom.estPerPerson) dom.estPerPerson.textContent = fmtBdt(activeEst.perPerson);
		if (dom.estTotalVal) dom.estTotalVal.textContent = fmtBdt(activeEst.total);

		if (dom.estTotalLabel) {
			if (state.lang === 'bn') {
				dom.estTotalLabel.textContent = fmtNum(state.estTravelers) + ' জনের মোট খরচ (' + fmtNum(state.estDays) + ' দিন)';
			} else {
				const ppl = state.estTravelers === 1 ? '1 Traveler' : state.estTravelers + ' Travelers';
				const dy = state.estDays === 1 ? '1 Day' : state.estDays + ' Days';
				dom.estTotalLabel.textContent = 'Total for ' + ppl + ' (' + dy + ')';
			}
		}

		if (dom.estPkgNote) {
			dom.estPkgNote.textContent = activeEst.note;
		}

		if (dom.estScaledNote) {
			if (activeEst.isScaled) {
				dom.estScaledNote.hidden = false;
				dom.estScaledNote.textContent = state.lang === 'bn'
					? `তথ্যসূত্রে থাকা ${fmtNum(activeEst.baseDays)} দিনের প্যাকেজ (${fmtBdt(activeEst.baseCost)}) অনুযায়ী ${fmtNum(state.estDays)} দিনের আনুমানিক হিসাব।`
					: `Proportional estimate for ${state.estDays} day(s) scaled from the listed ${activeEst.baseDays}-day package (${fmtBdt(activeEst.baseCost)}).`;
			} else {
				dom.estScaledNote.hidden = true;
			}
		}
	}

	function renderRouteTabs() {
		const isBus = state.activeRouteTab === 'bus';
		if (dom.tabBus) {
			dom.tabBus.classList.toggle('is-active', isBus);
			dom.tabBus.setAttribute('aria-selected', isBus ? 'true' : 'false');
		}
		if (dom.tabTrain) {
			dom.tabTrain.classList.toggle('is-active', !isBus);
			dom.tabTrain.setAttribute('aria-selected', !isBus ? 'true' : 'false');
		}
		if (dom.panelBus) dom.panelBus.hidden = !isBus;
		if (dom.panelTrain) dom.panelTrain.hidden = isBus;
	}

	function renderModalContent() {
		const place = getPlaceBySlug(state.activePlaceSlug);
		if (!place) return;

		const originDist = getDistrictByName(state.originDistrict) || state.districts[0];
		const distInfo = originDist ? getDistanceInfo(originDist.name_en, place.slug) : { road_km: 0, est_drive_hours: 0 };

		if (dom.modalDivDist) {
			dom.modalDivDist.textContent = getPlaceDivision(place) + ' · ' + getPlaceDistrict(place);
		}
		if (dom.modalCategory) {
			dom.modalCategory.textContent = getCategoryLabel(place.category);
		}
		if (dom.modalTitle) {
			dom.modalTitle.textContent = getPlaceName(place);
		}
		if (dom.modalBestTime) {
			dom.modalBestTime.textContent = state.lang === 'bn' ? place.best_time_bn : place.best_time_en;
		}
		if (dom.modalCoverImg) {
			dom.modalCoverImg.src = getImageUrl(place);
			dom.modalCoverImg.alt = getPlaceName(place);
		}

		// Trip Ticket Strip
		if (dom.ticketLoc) {
			dom.ticketLoc.textContent = getPlaceDistrict(place) + ', ' + getPlaceDivision(place);
		}
		if (dom.modalOriginSelect) {
			dom.modalOriginSelect.value = state.originDistrict;
		}
		if (dom.ticketOriginPrint && originDist) {
			dom.ticketOriginPrint.textContent = getDistrictLabel(originDist);
		}
		if (dom.ticketDist) {
			dom.ticketDist.textContent = formatDistanceKm(distInfo.road_km);
		}
		if (dom.ticketDur) {
			dom.ticketDur.textContent = formatDuration(distInfo.est_drive_hours);
		}
		if (dom.ticketBudget) {
			dom.ticketBudget.textContent = fmtBdt(getStartingBudget(place));
		}

		// Narrative blocks
		if (dom.modalWhatSpecial) {
			dom.modalWhatSpecial.textContent = state.lang === 'bn' ? place.what_is_special_bn : place.what_is_special_en;
		}
		if (dom.modalWhySpecial) {
			dom.modalWhySpecial.textContent = state.lang === 'bn' ? place.why_special_bn : place.why_special_en;
		}
		if (dom.modalHistory) {
			dom.modalHistory.textContent = state.lang === 'bn' ? place.history_bn : place.history_en;
		}

		// Bus & Train routes
		const busText = state.lang === 'bn' ? place.routes.bus_bn : place.routes.bus_en;
		const trainText = state.lang === 'bn' ? place.routes.train_bn : place.routes.train_en;
		if (dom.modalRouteBus) dom.modalRouteBus.textContent = busText;
		if (dom.modalRouteTrain) dom.modalRouteTrain.textContent = trainText;
		if (dom.printRouteBus) dom.printRouteBus.textContent = busText;
		if (dom.printRouteTrain) dom.printRouteTrain.textContent = trainText;
		renderRouteTabs();

		// Cost Estimator
		renderModalEstimator(place);

		// Day-by-Day Itinerary
		if (dom.modalItinerary) {
			dom.modalItinerary.innerHTML = '';
			(place.itinerary || []).forEach(function (item) {
				const li = document.createElement('li');
				li.className = 'pothik-timeline__item';

				const dayBadge = document.createElement('span');
				dayBadge.className = 'pothik-timeline__day';
				dayBadge.textContent = state.lang === 'bn'
					? 'দিন ' + fmtNum(item.day)
					: 'Day ' + item.day;

				const content = document.createElement('div');
				const h4 = document.createElement('h4');
				h4.className = 'pothik-timeline__title';
				h4.textContent = state.lang === 'bn' ? item.title_bn : item.title_en;

				const p = document.createElement('p');
				p.className = 'pothik-timeline__plan';
				p.textContent = state.lang === 'bn' ? item.plan_bn : item.plan_en;

				content.appendChild(h4);
				content.appendChild(p);
				li.appendChild(dayBadge);
				li.appendChild(content);
				dom.modalItinerary.appendChild(li);
			});
		}
	}

	/* ======================================================================
	   10. Event Binding & Initialization
	   ====================================================================== */

	function bindEvents() {
		// Language Toggle
		dom.langButtons.forEach(function (btn) {
			btn.addEventListener('click', function () {
				const nextLang = btn.getAttribute('data-lang-btn');
				if (nextLang && nextLang !== state.lang) {
					applyLanguage(nextLang);
				}
			});
		});

		// Mobile Menu Toggle
		if (dom.menuToggle && dom.primaryNav) {
			dom.menuToggle.addEventListener('click', function () {
				const open = dom.primaryNav.classList.toggle('is-open');
				dom.menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
			});
			dom.primaryNav.querySelectorAll('a').forEach(function (link) {
				link.addEventListener('click', function () {
					dom.primaryNav.classList.remove('is-open');
					dom.menuToggle.setAttribute('aria-expanded', 'false');
				});
			});
		}

		// Synced Search Inputs
		function handleSearchChange(val) {
			state.search = val;
			if (dom.heroSearchInput && dom.heroSearchInput.value !== val) {
				dom.heroSearchInput.value = val;
			}
			if (dom.filterSearchInput && dom.filterSearchInput.value !== val) {
				dom.filterSearchInput.value = val;
			}
			renderPlacesGrid();
		}

		if (dom.heroSearchInput) {
			dom.heroSearchInput.addEventListener('input', function (e) {
				handleSearchChange(e.target.value);
			});
		}

		if (dom.heroSearchForm) {
			dom.heroSearchForm.addEventListener('submit', function (e) {
				e.preventDefault();
				const target = document.getElementById('destinations');
				if (target) {
					target.scrollIntoView({ behavior: 'smooth' });
				}
			});
		}

		if (dom.filterSearchInput) {
			dom.filterSearchInput.addEventListener('input', function (e) {
				handleSearchChange(e.target.value);
			});
		}

		function resetFilters() {
			state.division = 'all';
			state.categoryGroup = 'all';
			handleSearchChange('');
			renderFilterPills();
			renderPlacesGrid();
		}

		if (dom.filterResetBtn) {
			dom.filterResetBtn.addEventListener('click', resetFilters);
		}
		if (dom.emptyResetBtn) {
			dom.emptyResetBtn.addEventListener('click', resetFilters);
		}

		// Hero Spotlight Controls
		if (dom.spotlightPrev) {
			dom.spotlightPrev.addEventListener('click', function () {
				state.spotlightIndex -= 1;
				renderSpotlight();
			});
		}
		if (dom.spotlightNext) {
			dom.spotlightNext.addEventListener('click', function () {
				state.spotlightIndex += 1;
				renderSpotlight();
			});
		}
		if (dom.spotlightOpen) {
			dom.spotlightOpen.addEventListener('click', function () {
				const items = getSpotlightPlaces();
				if (items[state.spotlightIndex]) {
					openPlaceModal(items[state.spotlightIndex].slug);
				}
			});
		}

		// 64-District Calculator Controls
		function syncOriginDistrict(newOrigin) {
			state.originDistrict = newOrigin;
			if (dom.calcOrigin) dom.calcOrigin.value = newOrigin;
			if (dom.modalOriginSelect) dom.modalOriginSelect.value = newOrigin;
			renderCalculator();
			renderPlacesGrid();
			if (state.activePlaceSlug) {
				renderModalContent();
			}
		}

		if (dom.calcOrigin) {
			dom.calcOrigin.addEventListener('change', function (e) {
				syncOriginDistrict(e.target.value);
			});
		}

		if (dom.modalOriginSelect) {
			dom.modalOriginSelect.addEventListener('change', function (e) {
				syncOriginDistrict(e.target.value);
			});
		}

		if (dom.calcDest) {
			dom.calcDest.addEventListener('change', function (e) {
				state.calcDestination = e.target.value;
				renderCalculator();
			});
		}

		if (dom.calcOpenGuide) {
			dom.calcOpenGuide.addEventListener('click', function () {
				openPlaceModal(state.calcDestination);
			});
		}

		// Footer division quick filters
		dom.footerDivButtons.forEach(function (btn) {
			btn.addEventListener('click', function () {
				const divId = btn.getAttribute('data-footer-division');
				if (divId) {
					state.division = divId;
					renderFilterPills();
					renderPlacesGrid();
					const target = document.getElementById('destinations');
					if (target) target.scrollIntoView({ behavior: 'smooth' });
				}
			});
		});

		if (dom.backToTop) {
			dom.backToTop.addEventListener('click', function () {
				window.scrollTo({ top: 0, behavior: 'smooth' });
			});
		}

		// Modal Close & Keyboard Esc
		dom.modalCloseTriggers.forEach(function (el) {
			el.addEventListener('click', closePlaceModal);
		});

		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && state.activePlaceSlug) {
				closePlaceModal();
			}
		});

		// Route Tabs
		[dom.tabBus, dom.tabTrain].forEach(function (tab) {
			if (!tab) return;
			tab.addEventListener('click', function () {
				state.activeRouteTab = tab.getAttribute('data-route-tab') || 'bus';
				renderRouteTabs();
			});
		});

		// Cost Estimator Controls
		dom.estDaysButtons.forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.estDays = Number(btn.getAttribute('data-est-days')) || 2;
				const place = getPlaceBySlug(state.activePlaceSlug);
				if (place) renderModalEstimator(place);
			});
		});

		dom.estStyleButtons.forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.estStyle = btn.getAttribute('data-est-style') || 'standard';
				const place = getPlaceBySlug(state.activePlaceSlug);
				if (place) renderModalEstimator(place);
			});
		});

		function setTravelers(n) {
			state.estTravelers = Math.min(15, Math.max(1, Number(n) || 1));
			const place = getPlaceBySlug(state.activePlaceSlug);
			if (place) renderModalEstimator(place);
		}

		if (dom.estMinus) {
			dom.estMinus.addEventListener('click', function () {
				setTravelers(state.estTravelers - 1);
			});
		}
		if (dom.estPlus) {
			dom.estPlus.addEventListener('click', function () {
				setTravelers(state.estTravelers + 1);
			});
		}
		if (dom.estRange) {
			dom.estRange.addEventListener('input', function (e) {
				setTravelers(e.target.value);
			});
		}

		// Print / Save Itinerary
		dom.modalPrintBtns.forEach(function (btn) {
			btn.addEventListener('click', function () {
				window.print();
			});
		});
	}

	function checkDeepLink() {
		const hash = window.location.hash || '';
		if (hash.indexOf('#guide/') === 0) {
			const slug = decodeURIComponent(hash.slice('#guide/'.length));
			if (getPlaceBySlug(slug)) {
				openPlaceModal(slug);
				return;
			}
		}
		try {
			const params = new URLSearchParams(window.location.search);
			const qSlug = params.get('place');
			if (qSlug && getPlaceBySlug(qSlug)) {
				openPlaceModal(qSlug);
			}
		} catch (e) {}
	}

	async function loadData() {
		const wpData = window.POTHIK_DATA || {};
		state.themeUrl = wpData.themeUrl || '.';

		if (Array.isArray(wpData.places) && wpData.places.length && Array.isArray(wpData.districts) && wpData.districts.length) {
			state.places = wpData.places;
			state.districts = wpData.districts;
			state.distanceMatrix = wpData.distanceMatrix || {};
			return;
		}

		// Fallback to local JSON assets if localized data isn't populated.
		const dataBase = wpData.dataUrl || (state.themeUrl.replace(/\/+$/, '') + '/assets/data/');
		const [placesRes, distsRes, matrixRes] = await Promise.all([
			fetch(dataBase + 'places_bangladesh.json'),
			fetch(dataBase + 'districts_64.json'),
			fetch(dataBase + 'district_distance_matrix.json')
		]);
		state.places = await placesRes.json();
		state.districts = await distsRes.json();
		state.distanceMatrix = await matrixRes.json();
	}

	async function init() {
		cacheDom();
		try {
			await loadData();
		} catch (err) {
			console.error('POTHIK: Failed to load destination datasets.', err);
			return;
		}

		if (state.places.length) {
			state.calcDestination = state.places[0].slug;
		}

		bindEvents();
		applyLanguage(state.lang);
		checkDeepLink();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
