'use client';

export default function RulesRegulationPage() {
  return (
    <div className="p-3 lg:p-5">
      <div className="rounded-lg border border-gray-200 bg-white p-5 text-xs leading-relaxed text-gray-800 shadow-sm space-y-4">
        <section className="space-y-1.5">
          <h1 className="text-sm font-bold uppercase text-gray-900">PART A - INTRODUCTION</h1>
          <h2 className="font-bold text-gray-900">Use and Interpretation</h2>
          <p>
            These Rules and Regulations (&quot;Rules&quot;) form part of the <strong>Rudra777</strong> terms and conditions.
            The Rules apply to all bets placed on the <strong>Rudra777</strong> online platform. They consist of the following sections:
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Introduction (Part A)</li>
            <li>General Rules (Part B)</li>
            <li>Specific Sports Rules (Part C) – applicable to certain sports.</li>
          </ul>
          <p>
            The General Rules apply to all bets unless specified otherwise in the Specific Sports Rules. In case of any inconsistency,
            the Specific Sports Rules take precedence.
          </p>
          <h3 className="pt-1 font-bold text-gray-900">Customer Responsibility</h3>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Customers must ensure they are aware of all the Rules for any market on which they wish to place a bet.</li>
            <li>Customers using the &quot;one-click&quot; option to place bets are solely responsible for their actions.</li>
          </ul>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-sm font-bold uppercase text-gray-900">PART B - GENERAL RULES</h2>
          <h3 className="font-bold text-gray-900">Matters beyond the Site&apos;s reasonable control and malfunctions</h3>
          <p>The Site is not liable for any loss or damage you may suffer because of any:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>Act of God.</li>
            <li>Power cut.</li>
            <li>Trade or labour dispute.</li>
            <li>Act, failure, or omission of any government or authority.</li>
            <li>Obstruction or failure of telecommunication services.</li>
            <li>Any other delay or failure caused by a third party or otherwise outside of our control.</li>
          </ul>
          <h3 className="pt-1 font-bold text-gray-900">Managing markets In-Play</h3>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>For everything other than horse racing and greyhound racing, if a market is not scheduled to be turned in-play but the Site fails to suspend the market at the relevant time, bets matched after that scheduled off time may be void.</li>
            <li>Customers are responsible for managing their in-play bets at all times.</li>
            <li>For in-play betting, transmissions described as &quot;live&quot; by some broadcasters may actually be delayed or pre-recorded.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold uppercase text-gray-900">PART C - SPECIFIC SPORTS RULES</h2>

          <div>
            <h3 className="font-bold text-gray-900">Cricket</h3>
            <ul className="list-disc pl-5 space-y-0.5 mt-1">
              <li>If a ball is not bowled during a competition, series or match then all bets will be void except for those on any market that has been unconditionally determined.</li>
              <li>If a match is shortened by weather, all bets will be settled according to the official result (including Duckworth Lewis method).</li>
              <li>Test matches: If not scheduled to be completed within five days after original scheduled completion date, bets on un-determined markets will be void.</li>
              <li>Limited Over matches: If declared &quot;No Result&quot;, bets will be void except on unconditionally determined markets. Super Over bets will be void in the event of a tied Super Over.</li>
              <li>Sessions/Innings/Player Runs - Fancy: Based on Haar-Jeet odds format. Batsman Runs stand if the batsman has faced one ball or is given out before first ball is faced.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-gray-900">Soccer</h3>
            <ul className="list-disc pl-5 space-y-0.5 mt-1">
              <li>Match odds bets apply to the full duration of play according to match officials, plus any stoppage time (excluding Extra Time or Penalties unless stated).</li>
              <li>If a match has not started by 23:59 (local time) on its scheduled start date, all bets will be void unless rescheduled within three days of its original start date.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-gray-900">Tennis</h3>
            <ul className="list-disc pl-5 space-y-0.5 mt-1">
              <li>If a player or pairing retires or is disqualified in any match, the player/pairing progressing to the next round will be deemed the winner, provided at least one set has been completed.</li>
              <li>All bets stand regardless of changes to scheduled venues or playing surface.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-gray-900">Greyhound Racing &amp; Horseracing</h3>
            <ul className="list-disc pl-5 space-y-0.5 mt-1">
              <li>All individual race markets are determined according to the official result at the time of the &apos;weigh-in&apos; / green light announcement.</li>
              <li>If a race is abandoned or declared void, or in the event of a walkover, all bets on that race will be void.</li>
              <li>Reduction factors apply to non-runners declared prior to the start of the race.</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
