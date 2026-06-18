use crate::algorithms;
use crate::events::SortEvent;

pub fn run_algorithm(algorithm: &str, array: &mut [u32]) -> Vec<SortEvent> {
    let mut events = Vec::new();

    match algorithm {
        "bubble" => algorithms::bubble::sort(array, &mut events),
        "insertion" => algorithms::insertion::sort(array, &mut events),
        "selection" => algorithms::selection::sort(array, &mut events),
        "merge" => algorithms::merge::sort(array, &mut events),
        "quick" => algorithms::quick::sort(array, &mut events),
        "heap" => algorithms::heap::sort(array, &mut events),
        _ => {}
    }

    events
}

pub struct Stats {
    pub comparisons: usize,
    pub swaps: usize,
    pub sets: usize,
    pub total_events: usize,
}

pub fn compute_stats(events: &[SortEvent]) -> Stats {
    let mut stats = Stats {
        comparisons: 0,
        swaps: 0,
        sets: 0,
        total_events: events.len(),
    };

    for event in events {
        match event {
            SortEvent::Compare(..) => stats.comparisons += 1,
            SortEvent::Swap(..) => stats.swaps += 1,
            SortEvent::Set(..) => stats.sets += 1,
            SortEvent::Sorted(..) => {}
        }
    }

    stats
}
