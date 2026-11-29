package com.example.streamflix.examples;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ExampleRepository extends JpaRepository<FilmEntity, Long> {

}
