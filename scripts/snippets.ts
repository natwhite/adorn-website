// Generates the "derived artifact" outputs shown on the homepage from the REAL library, so the site
// never displays a hand-written schema that could drift from what adorn actually emits.
//
//   npm run snippets   (runs $ADORN_DIR's ts-node against $ADORN_DIR/dist, ADORN_DIR defaulting to
//   ../adorn; writes public/assets/snippets.json)
//
// The library is loaded at run time from ADORN_DIR (set to an absolute path by run-snippets.mjs), so
// pointing ADORN_DIR at a release build renders that release, never whatever ../adorn's master holds.
// The `typeof import(...)` paths below are for editor types only; they are erased under --transpile-only.
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const adornDir = resolve(process.env.ADORN_DIR ?? resolve(__dirname, '../../adorn'));
const load = <T>(sub: string): T => require(resolve(adornDir, 'dist', sub));

const {
    Contract, Describe, Name, NotEmpty, OneOf, GreaterThanEqual, LessThanEqual,
    contract, Contracts, RelationContracts: R, setContractDiagnosticsEnabled, setValueDisclosure,
} = load<typeof import('../../adorn/dist/index')>('index');
const {toolSchemaForMethod, documentClass, renderMarkdown} = load<typeof import('../../adorn/dist/schema')>('schema');
const {telemetryForClass, serializeTelemetry} = load<typeof import('../../adorn/dist/privacy')>('privacy');
const {contractDiff, contractSnapshot} = load<typeof import('../../adorn/dist/introspection')>('introspection');
const {fuzzFunction, fuzzMethod, formatFuzzReport} =
    load<typeof import('../../adorn/dist/addons/test/index')>('addons/test/index');
const {rules: lintRules} = load<typeof import('../../adorn/dist/addons/eslint/index')>('addons/eslint/index');

setContractDiagnosticsEnabled(false);

// The canonical homepage example: a plain contracted method, no @Tool. The tool description is given at
// the projection call site, as the homepage shows it. @Name declares each parameter's name, which keys the
// tool schema and survives minification.
@Contract()
class WeatherService {
    getWeather(
        @Name('location') @Describe('the city to look up') @NotEmpty() location: string,
        @Name('unit') @OneOf(['celsius', 'fahrenheit']) unit: string,
        @Name('days') @GreaterThanEqual(1) @LessThanEqual(7) days: number,
    ): string {
        return `${days}-day forecast for ${location} in ${unit}`;
    }
}

let violation = '';
try {
    new WeatherService().getWeather('Lisbon', 'celsius', 99);
} catch (e) {
    violation = (e as Error).message;
}

// The homepage testing section: a pricing rule whose first 500 calls are free, with an off-by-one in one body.
const {Arg, Result} = R;
const billSpec = (cap: number) => ({
    params: [{descriptor: [Contracts.number.integer(), Contracts.number.between(0, cap)]}],
    returns: Contracts.number.greaterThanEqual(0),
    ensures: [R.Implies(R.LessThanEqual(Arg(0), 500), R.Equal(Result(), 0))],
});
const monthlyBill = contract(billSpec(100_000), function monthlyBill(calls: number) {
    return calls <= 500 ? 0 : 5 + (calls - 500) * 0.01;
});
const monthlyBillBuggy = contract(billSpec(100_000), function monthlyBill(calls: number) {
    return calls < 500 ? 0 : 5 + (calls - 500) * 0.01;
});
// The next release: calls capped at 50 000, and a credit may take the bill below 0.
const monthlyBillNext = contract(
    {...billSpec(50_000), returns: Contracts.number.finite()},
    function monthlyBill(calls: number) {
        return calls <= 500 ? 0 : 5 + (calls - 500) * 0.01 - 10;
    },
);

setValueDisclosure('all'); // the homepage shows the counterexample, as a local run would
const fuzzFound = formatFuzzReport(fuzzFunction(monthlyBillBuggy, {seed: 42}));
setValueDisclosure('none');

const out = {
    toolSchema: JSON.stringify(
        toolSchemaForMethod(WeatherService, 'getWeather', {description: 'Look up a weather forecast.'}),
        null,
        2,
    ),
    violation,
    markdown: renderMarkdown([documentClass(WeatherService)]),
    telemetry: serializeTelemetry(telemetryForClass(WeatherService)),
    fuzzWeather: formatFuzzReport(
        fuzzMethod({target: WeatherService, method: 'getWeather', subject: () => new WeatherService(), seed: 7}),
    ),
    fuzzFound,
    // The homepage lint sample: the rule's own message template, filled for an undecorated 'unit'.
    lintUntyped: lintRules['typed-parameters'].meta.messages.untyped
        .replace('{{name}}', 'unit')
        .replace('{{method}}', 'getWeather'),
    fuzzClean: formatFuzzReport(fuzzFunction(monthlyBill, {seed: 42, determinism: true})),
    contractDiff: JSON.stringify(
        contractDiff(JSON.parse(JSON.stringify(contractSnapshot(monthlyBill))), monthlyBillNext),
        null,
        2,
    ),
};
writeFileSync(resolve(__dirname, '../public/assets/snippets.json'), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out, null, 2));
