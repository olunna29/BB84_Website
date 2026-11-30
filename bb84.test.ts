import { describe,it,expect } from "vitest";
import { simulate, seededRandom } from "./bb84";
const base={count:60000,seed:42,eve:"none" as const,eveFraction:1,fixedBasis:"rectilinear" as const,distanceKm:0,detectorError:0,sampleFraction:1,qberThreshold:.11};
describe("BB84 educational model",()=>{
 it("produces reproducible random sequences",()=>{expect(seededRandom(4)()).toBe(seededRandom(4)());});
 it("has essentially zero QBER without Eve or noise",()=>{expect(simulate(base).qber).toBe(0);});
 it("approaches 25% QBER under full random-basis intercept-resend",()=>{const q=simulate({...base,eve:"random"}).qber!;expect(q).toBeGreaterThan(.235);expect(q).toBeLessThan(.265);});
 it("has about half as much QBER when Eve intercepts half the photons",()=>{const q=simulate({...base,eve:"partial",eveFraction:.5}).qber!;expect(q).toBeGreaterThan(.105);expect(q).toBeLessThan(.145);});
});
