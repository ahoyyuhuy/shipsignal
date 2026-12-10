import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button,
  Heading,
  Inline,
  List,
  ListItem,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const appearanceFor = (score) =>
  score >= 85 ? 'success' : score >= 65 ? 'inprogress' : score >= 45 ? 'moved' : 'removed';

const App = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError(null);
    invoke('getShipSignal')
      .then((d) => {
        if (d && d.error) setError(d.error);
        else setData(d);
      })
      .catch((e) => setError(String((e && e.message) || e)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading && !data) return <Spinner label="Reading Jira and Teamwork Graph context" />;
  if (error) {
    return (
      <Stack space="space.100">
        <SectionMessage appearance="error" title="ShipSignal could not load">
          <Text>{error}</Text>
        </SectionMessage>
        <Button onClick={load}>Try again</Button>
      </Stack>
    );
  }
  if (!data) return <Text>No signal yet.</Text>;

  return (
    <Stack space="space.150">
      <Inline space="space.100" alignBlock="center">
        <Heading size="medium">ShipSignal {data.score}/100</Heading>
        <Lozenge appearance={appearanceFor(data.score)}>{data.grade}</Lozenge>
      </Inline>
      <Text>
        {data.issueKey} · {data.status || 'unknown status'} · {data.assignee || 'unassigned'}
      </Text>

      {data.nextActions && data.nextActions.length > 0 && (
        <Stack space="space.050">
          <Text weight="bold">Next actions</Text>
          <List type="unordered">
            {data.nextActions.map((a) => (
              <ListItem key={a}>
                <Text>{a}</Text>
              </ListItem>
            ))}
          </List>
        </Stack>
      )}

      <Stack space="space.050">
        <Text weight="bold">Why this score</Text>
        {data.signals.map((s) => (
          <Inline key={s.label} space="space.100" alignBlock="center">
            <Lozenge appearance={s.delta < 0 ? 'removed' : 'success'}>
              {s.delta > 0 ? `+${s.delta}` : `${s.delta}`}
            </Lozenge>
            <Text>
              {s.label}: {s.detail}
            </Text>
          </Inline>
        ))}
      </Stack>

      {data.goalNames && data.goalNames.length > 0 && (
        <Text>Linked goals: {data.goalNames.join(', ')}</Text>
      )}

      {data.unknowns && data.unknowns.length > 0 && (
        <SectionMessage appearance="information" title="Incomplete context">
          <Text>
            Not counted in the score because it could not be read: {data.unknowns.join(', ')}.
          </Text>
        </SectionMessage>
      )}
      {data.notes && data.notes.length > 0 && (
        <Text>{data.notes.join(' ')}</Text>
      )}

      <Button onClick={load}>Refresh signal</Button>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
