use crate::events::SortEvent;

pub fn sort(array: &mut [u32], events: &mut Vec<SortEvent>) {
    let n = array.len();
    if n <= 1 {
        return;
    }

    let mut temp = vec![0u32; n];
    let indices: Vec<usize> = (0..n).collect();
    merge_sort(array, &indices, &mut temp, events);

    for k in 0..n {
        events.push(SortEvent::Sorted(k));
    }
}

fn merge_sort(
    array: &mut [u32],
    indices: &[usize],
    temp: &mut [u32],
    events: &mut Vec<SortEvent>,
) {
    let n = indices.len();
    if n <= 1 {
        return;
    }

    let mid = n / 2;
    merge_sort(array, &indices[..mid], temp, events);
    merge_sort(array, &indices[mid..], temp, events);
    merge(array, indices, mid, temp, events);
}

fn merge(
    array: &mut [u32],
    indices: &[usize],
    mid: usize,
    temp: &mut [u32],
    events: &mut Vec<SortEvent>,
) {
    let n = indices.len();
    let mut i = 0;
    let mut j = mid;
    let mut k = 0;

    while i < mid && j < n {
        events.push(SortEvent::Compare(indices[i], indices[j]));
        if array[indices[i]] <= array[indices[j]] {
            temp[k] = array[indices[i]];
            i += 1;
        } else {
            temp[k] = array[indices[j]];
            j += 1;
        }
        k += 1;
    }

    while i < mid {
        temp[k] = array[indices[i]];
        i += 1;
        k += 1;
    }

    while j < n {
        temp[k] = array[indices[j]];
        j += 1;
        k += 1;
    }

    for (t, &idx) in indices.iter().enumerate() {
        array[idx] = temp[t];
        events.push(SortEvent::Set(idx, temp[t]));
    }
}
