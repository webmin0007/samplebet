'use client';

export default function ResponsibleGamblingPage() {
  return (
    <div className="p-3 lg:p-5">
      <div className="rounded-lg border border-gray-200 bg-white p-5 text-xs leading-relaxed text-gray-800 shadow-sm space-y-2.5">
        <p>
          The Site is committed to Responsible Gambling and we take our responsibilities towards our customers very seriously.
          We aim to provide an environment in which you can bet in a safe, fair, and above all responsible manner.
          If you feel you may have a problem when it comes to controlling your gambling, please consider using one of our tools aimed at helping this:
        </p>
        <ol className="list-decimal pl-5 space-y-1">
          <li>By selecting a deposit limit per day, week, or month.</li>
          <li>By using our &quot;time out&quot; facility to allow you to suspend your account activity for 24 hours, one week, one month or any other period up to a maximum of 6 weeks.</li>
          <li>
            Opting for a self-exclusion, the minimum period being six months which means your account will be blocked for a set amount of time.
            Self-exclusions cannot be undone and may only be unlocked by contacting customer services when the self-exclusion time runs out.
          </li>
        </ol>
      </div>
    </div>
  );
}
