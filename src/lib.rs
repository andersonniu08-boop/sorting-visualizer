mod algorithms;
mod events;
mod visualizer;

use serde::Serialize;
use wasm_bindgen::prelude::*;

#[derive(Serialize)]
struct SortResult {
    events: Vec<EventPayload>,
    stats: StatsPayload,
}

#[derive(Serialize)]
struct EventPayload {
    #[serde(rename = "type")]
    event_type: String,
    a: usize,
    #[serde(skip_serializing_if = "Option::is_none")]
    b: Option<usize>,
    #[serde(skip_serializing_if = "Option::is_none")]
    val: Option<u32>,
}

#[derive(Serialize)]
struct StatsPayload {
    comparisons: usize,
    swaps: usize,
    sets: usize,
    total_events: usize,
}

#[wasm_bindgen]
pub fn sort(algorithm: String, array_js: Vec<u32>) -> String {
    let mut array = array_js;
    let events = visualizer::run_algorithm(&algorithm, &mut array);
    let stats = visualizer::compute_stats(&events);

    let payload_events: Vec<EventPayload> = events
        .iter()
        .map(|e| match e {
            events::SortEvent::Compare(a, b) => EventPayload {
                event_type: "compare".into(),
                a: *a,
                b: Some(*b),
                val: None,
            },
            events::SortEvent::Swap(a, b) => EventPayload {
                event_type: "swap".into(),
                a: *a,
                b: Some(*b),
                val: None,
            },
            events::SortEvent::Set(a, v) => EventPayload {
                event_type: "set".into(),
                a: *a,
                b: None,
                val: Some(*v),
            },
            events::SortEvent::Sorted(a) => EventPayload {
                event_type: "sorted".into(),
                a: *a,
                b: None,
                val: None,
            },
        })
        .collect();

    let result = SortResult {
        events: payload_events,
        stats: StatsPayload {
            comparisons: stats.comparisons,
            swaps: stats.swaps,
            sets: stats.sets,
            total_events: stats.total_events,
        },
    };

    serde_json::to_string(&result).unwrap_or_default()
}
