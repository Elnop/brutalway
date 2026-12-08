import type {
	Depth,
	ExportFormat,
	ExportFraming,
	ExportState,
	ExportStatus,
	LayerDeclaration,
	LayerScope,
	RoleLabels,
	View,
} from '#src/features/app/AppTypes.ts';
import { cyclesLayer } from '#src/features/app/lib/cyclesLayer.ts';
import { hotLayer } from '#src/features/app/lib/hotLayer.ts';
import {
	CYCLES_VIEW_ID,
	HOT_VIEW_ID,
	SIMPLE_VIEW_ID,
} from '#src/features/app/configs/ViewsConfig.ts';

export { CYCLES_VIEW_ID, HOT_VIEW_ID, SIMPLE_VIEW_ID };

export const BUDGET = 60;
export const DEFAULT_BUDGET = 24;
export const MIN_BUDGET = 0;
export const BUDGET_STEP = 10;
export const BUDGET_FLOOR = 1;
export const BUDGET_CEILING = 500;
export const MAX_IMPORT_PATHS = 5;
export const DEFAULT_DEPTH: Depth = 2;
export const DEPTHS: Depth[] = [1, 2, 3, 'all'];
export const EXTERNAL_KINDS: readonly string[] = ['package', 'builtin', 'http'];
export const EXTERNAL_FILTERS: Record<string, { label: string; hint: string }> = {
	package: { label: 'Paquets', hint: 'Paquets npm importés' },
	builtin: { label: 'Modules Node', hint: 'Modules intégrés de Node.js' },
	http: { label: 'Origines HTTP', hint: 'Cibles des appels réseau, groupées par origine' },
};
export const EXTERNALS_SWITCH = {
	label: 'Dépendances externes',
	hint: 'Affiche les paquets, les modules Node et les origines HTTP utilisés par les fichiers',
};
export const USE_SECTIONS = [
	{ label: 'Paquets importés', kinds: ['package', 'builtin'] },
	{ label: 'Appels réseau', kinds: ['http'] },
];
export const LAYERS: LayerDeclaration[] = [cyclesLayer, hotLayer];
export const NO_LAYERS: LayerScope = { view: SIMPLE_VIEW_ID, layers: [] };
export const BUDGET_STORAGE_KEY = 'brutal-graph.budget';
export const READABLE_ZOOM = 0.6;
export const PAD = 40;
export const HGAP = 90;
export const RANK_GAP = 60;
export const COLUMN_GAP = 22;
export const VGAP = 12;
export const HEADER = 30;
export const BOX_TOP = 12;
export const BOX_PAD = 14;
export const SIZE = {
	file: { w: 210, h: 30 },
	dir: { w: 240, h: 58 },
	ext: { w: 240, h: 46 },
	dep: { w: 240, h: 46 },
} as const;
export const ASPECT = 1.6;
export const TARGET_HEIGHTS = [1, 1.4, 2, 2.8, 4];
export const ASPECT_TOLERANCE = 0.05;
export const NAME_BASE_WIDTH = 56;
export const NAME_CHAR_WIDTH = 8.5;
export const EXT_COLUMN_HEIGHT = 240;
export const FIT_ZOOM = 1.2;
export const FIT_MIN_HEIGHT = 120;
export const FIT_PAD = 30;
export const FIT_MARGIN = 24;
export const FIT_TOP_FLOATING = 68;
export const OVERLAY_GAP = 32;
export const ZOOM_IN = 1.25;
export const ZOOM_OUT = 0.8;
export const TREE_INDENT = 10;
export const TREE_STEP = 14;
export const ZOOM_RANGE: [number, number] = [0.05, 2.5];
export const WHEEL_SPEED = 0.0015;
export const WHEEL_COMMIT_MS = 120;
export const DRAG_THRESHOLD = 4;
export const MOBILE_MAX_WIDTH = 900;
export const DOT_STEP = 18;
export const DOT_MIN = 9;
export const BOX_FILLS = 4;
export const CARET_INSET = 32;
export const ROLE_LABELS: RoleLabels = {
	entry: 'entrée · page · route',
	component: 'composant',
	hook: 'hook',
	module: 'logique',
	types: 'types',
	config: 'config',
	style: 'styles',
	content: 'contenu',
	test: 'test',
};
export const UNRESOLVED_LABEL = 'Imports non résolus';
export const NO_SEARCH_RESULT = 'Aucun résultat';
export const EMPTY_TEXTS: Record<string, string> = {
	'Importe ↓': 'N’importe aucun fichier du projet.',
	'Importé par ↑': 'Aucun fichier ne l’importe.',
	'Utilise (à ce niveau)': 'Rien à ce niveau.',
	'Utilisé par (à ce niveau)': 'Rien à ce niveau.',
	'Sous-dossiers': 'Aucun sous-dossier.',
	'Dépendances extérieures': 'Aucune.',
	'Fichiers qui l’utilisent': 'Aucun.',
	'Utilisé depuis l’extérieur par': 'Personne.',
	Cycle: 'Ce fichier n’est dans aucun cycle.',
};
export const PATH_TITLE = 'Chemin d’import';
export const PICK_MESSAGE = 'Cliquez sur le fichier cible, dans le graphe ou dans l’arborescence.';
export const CHANGES_VIEW_ID = 'changes';
export const INACTIVE_TEXTS = {
	focus: {
		label: 'Masquer les dossiers inactifs',
		hint: 'Pendant un focus, n’affiche que les éléments reliés à la sélection',
	},
	changes: {
		label: 'Masquer les fichiers inchangés',
		hint: 'Garde les fichiers modifiés et ceux au bout d’un import changé, avec leurs dossiers',
	},
};
export const CHANGES_TEXTS = {
	region: 'Changements',
	previous: 'Commit précédent',
	next: 'Commit suivant',
	list: 'Liste des commits',
	choose: 'Choisir un commit…',
	loading: 'Chargement des changements…',
	truncated:
		'Liste des fichiers tronquée par GitHub (300 fichiers) : des changements manquent peut-être.',
	home: 'Accueil',
	homeHint: 'Retour à l’accueil',
	onlyTests: 'Seuls des tests ont changé',
	showTests: 'Afficher les tests',
};
export const UNREACHABLE =
	'Serveur brutal-graph injoignable : relancez brutal-graph, puis rechargez la page.';
export const COMMIT_PAGES = 25;
export const EXPORT_MARGIN = 24;
export const EXPORT_TITLE_HEIGHT = 44;
export const EXPORT_MIN_WIDTH = 360;
export const EXPORT_LEGEND_PAD = 10;
export const EXPORT_LEGEND_ROW = 24;
export const EXPORT_LEGEND_GAP = 14;
export const EXPORT_LEGEND_CHAR = 7;
export const EXPORT_LEGEND_SWATCH_GAP = 5;
export const EXPORT_TITLE_SIZE = 16;
export const PNG_SCALE = 2;
export const PNG_MAX_PIXELS = 16_000_000;
export const PNG_MAX_SIDE = 16_384;
export const PNG_TOO_LARGE = 'Trop grand pour un PNG, utilisez SVG';
export const EXPORT_DEFAULT_FILE = 'graph';
export const EXPORT_MIME = { svg: 'image/svg+xml', png: 'image/png' };
export const EXPORT_LABELS = {
	button: 'Exporter',
	formats: [
		{ id: 'svg', label: 'SVG' },
		{ id: 'png', label: 'PNG' },
	] satisfies Array<{ id: ExportFormat; label: string }>,
	framings: [
		{ id: 'view', label: 'Ce que je vois' },
		{ id: 'all', label: 'Tout' },
	] satisfies Array<{ id: ExportFraming; label: string }>,
	download: 'Télécharger',
	copy: 'Copier',
	format: 'Format',
	framing: 'Cadrage',
	copied: 'PNG copié dans le presse-papiers',
	downloaded: 'Fichier téléchargé',
	failed: 'Échec de l’export',
};
export const IDLE_STATUS: ExportStatus = { kind: 'idle', message: '' };
export const INITIAL_EXPORT_STATE: ExportState = {
	open: false,
	format: 'svg',
	framing: 'view',
	status: IDLE_STATUS,
};
export const START_VIEW: View = { zoom: 1, panX: 0, panY: 0 };
export const RING_MAX_NAMED = 16;
export const RING_MIN_TEXT = 11;
export const RING_CHAR_WIDTH = 8;
export const RING_MARGIN = 120;
export const RING_SINGLE_RADIUS = 60;
export const RING_NODE_RADIUS = 8;
export const RING_LINE_OFFSET = 6;
export const RING_ARROW_LENGTH = 10;
export const RING_ARROW_HALF_WIDTH = 4;
export const RING_LOOP_RADIUS = 14;
export const CYCLES_TEXTS = {
	title: 'Cycles',
	list: 'Cycles',
	choose: 'Choisir un cycle',
	previous: 'Cycle précédent',
	next: 'Cycle suivant',
	jump: "Voir dans l'arborescence",
	empty: 'Aucun cycle',
	emptyHint: 'Aucun groupe de fichiers ne s’importe en boucle.',
	home: 'Accueil',
	homeHint: 'Retour à l’accueil',
	withTests: 'avec les tests',
	withTestsHint: 'Afficher les cycles qui ne se ferment que par un fichier de test',
	testsShown: 'inclus',
	testsShownHint: 'Masquer les fichiers de test',
	testsLabel: 'Tests',
};
export const RING_EDGE_ENTRIES = [
	{ label: 'import de type', swatch: 'bg-swatch-ring-dashed' },
	{ label: 'import dynamique', swatch: 'bg-swatch-ring-dotted' },
];
export const RING_TEXT_GAP = 14;
export const RING_FOLDER_GAP = 14;
export const RING_VERTICAL_GAP = 16;
export const RING_TYPE_LABEL = 'type';
export const RING_BOUNDS_MARGIN = 16;
export const RING_MAX_SCALE = 1.6;
export const RING_LABEL_HALF_HEIGHT = 8;
export const RING_PAIR_RADIUS = 90;
export const RING_LABEL_OFFSET = 20;
export const HOT_MAX_BOXES = 8;
export const HOT_PAGE = 20;
export const HOT_OTHERS_KEY = '…';
export const HOT_REST_KEY = '+';
export const ROOT_LABEL = 'racine';
export const HOT_BOX_WIDTH = 180;
export const HOT_BOX_MAX_WIDTH = 280;
export const HOT_BOX_HEIGHT = 44;
export const HOT_CENTRE_WIDTH = 160;
export const HOT_CENTRE_HEIGHT = 60;
export const HOT_COLUMN_GAP = 60;
export const HOT_ROW_GAP = 14;
export const HOT_FRAME_HEADER = 28;
export const HOT_FRAME_PAD = 10;
export const HOT_MARGIN = 24;
export const HOT_STROKE_MIN = 1.5;
export const HOT_STROKE_RANGE = 6;
export const HOT_TEXTS = {
	title: 'Points chauds',
	list: 'Points chauds',
	choose: 'Choisir un fichier',
	previous: 'Fichier précédent',
	next: 'Fichier suivant',
	jump: "Voir dans l'arborescence",
	empty: 'Aucun import',
	emptyHint: 'Aucun fichier n’en importe un autre.',
	home: 'Accueil',
	more: 'Voir plus',
	measure: 'Mesure',
	importedBy: 'Importé par',
	imports: 'Importe',
	both: 'Les deux',
	open: 'Ouvrir',
	close: 'Fermer',
	edgeWidth: 'nombre de fichiers (épaisseur)',
	typeBorder: 'imports de type seulement (bordure)',
	ranked: 'fichiers classés',
	rankedOne: 'fichier classé',
	excluding: 'hors',
	testsLabel: 'Tests',
	testsShown: 'inclus',
	testsShownHint: 'Masquer les fichiers de test',
	testsHidden: 'masqués',
	testsHiddenHint: 'Afficher les fichiers de test',
};
export const HOT_MEASURE_CHOICES = [
	{ id: 'in', label: HOT_TEXTS.importedBy },
	{ id: 'out', label: HOT_TEXTS.imports },
	{ id: 'both', label: HOT_TEXTS.both },
] as const;
export const HOT_EXPORT_SIDES = {
	in: 'importé par',
	out: 'importe',
	both: 'importé par et importe',
};
export const HOT_CHAR_WIDTH = 8;
export const HOT_TEXT_PAD = 10;
export const HOT_LINE_EXTRA = 14;
export const HOT_EXCLUDED_NAMES = 3;
export const HOT_MAX_SCALE = 1.6;
export const HOT_CAPTION_Y = 12;
export const HOT_NAME_LINE = 0.36;
export const HOT_SUB_LINE = 0.72;
export const HOT_CHEVRON_SPACE = 20;
export const PREVIEW_ROWS = 5;
export const BACKDROP_BUDGET = 1;
export const BACKDROP_LEFT_SHARE = 0.6;
export const THUMBNAIL_PAD = 14;
export const THUMBNAIL_NODE_SHARE = 0.07;
export const THUMBNAIL_MARGIN_SHARE = 0.09;
export const THUMBNAIL_CROWD_SHARE = 1.1;
export const PREVIEW_TEXTS = {
  none: 'Aucun cycle',
  noChange: 'Aucune modification en cours',
  loading: 'Lecture des modifications…',
};
